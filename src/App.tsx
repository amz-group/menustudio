/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Globe, Loader2, Menu as MenuIcon, Search, X } from 'lucide-react';
import type {
  ActivationKeyRecord,
  AppLanguage,
  AppView,
  DigitalMenu,
  EditorTab,
  MenuVisitEvent,
  PaidPlanId,
  WorkspaceProfile,
} from './types';
import { getDict } from './utils/i18n';
import { generateActivationKeyCode, isStudioAdminEmail } from './utils/licenses';
import { canCreateMenu, filterMenus, getPlanLimits } from './utils/plans';
import { SHOWCASE_TEMPLATES } from './utils/seedData';
import {
  auth,
  completeGoogleRedirectSignIn,
  completeMagicEmailLinkSignIn,
  createActivationKeyCloud,
  createFullMenuCloud,
  deleteActivationKeyCloud,
  deleteCategoryCloud,
  deleteItemCloud,
  deleteMenuCloud,
  downgradeToFreeCloud,
  fetchActivationKeysCloud,
  fetchOwnerMenusCloud,
  fetchOwnerMenuVisitsCloud,
  fetchPublishedMenuBySlug,
  formatAuthErrorMessage,
  loadOrCreateProfile,
  recordMenuVisitCloud,
  redeemActivationKeyCloud,
  revokeActivationKeyCloud,
  saveProfilePreferencesCloud,
  signInWithEmailPassword,
  signInWithGoogle,
  signOutUser,
  updateMenuMetaCloud,
  upsertCategoryCloud,
  upsertItemCloud,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandMark } from './components/BrandMark';
import { AuthGateScreen } from './components/AuthGateScreen';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { MenusListView } from './components/MenusListView';
import { MenuEditorView } from './components/MenuEditorView';
import { DesignStudioView } from './components/DesignStudioView';
import { QrStudioView } from './components/QrStudioView';
import { AnalyticsView } from './components/AnalyticsView';
import { PlansSettingsView, type RedeemResult } from './components/PlansSettingsView';
import { AdminPortalView } from './components/AdminPortalView';
import { ProfileView, type ProfileEditableFields } from './components/ProfileView';
import { AboutView } from './components/AboutView';
import { CreateMenuModal } from './components/CreateMenuModal';
import { MobileMenuPreview } from './components/MobileMenuPreview';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const LANG_STORAGE_KEY = 'krd-menu-studio-lang';

function getStoredLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'ckb';
  } catch {
    return 'ckb';
  }
}

function createEmptyProfile(language: AppLanguage): WorkspaceProfile {
  const now = new Date().toISOString();
  return {
    uid: '',
    businessName: 'KRD Menu Studio',
    plan: 'free',
    language,
    currency: 'IQD',
    createdAt: now,
    updatedAt: now,
  };
}

function StudioApp() {
  const [language, setLanguage] = useState<AppLanguage>(() => getStoredLanguage());
  const [profile, setProfile] = useState<WorkspaceProfile>(() =>
    createEmptyProfile(getStoredLanguage())
  );
  const [menus, setMenus] = useState<DigitalMenu[]>([]);
  const [menuVisits, setMenuVisits] = useState<MenuVisitEvent[]>([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [activationKeys, setActivationKeys] = useState<ActivationKeyRecord[]>([]);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [editorInitialTab, setEditorInitialTab] = useState<EditorTab>('products');
  const [selectedMenuId, setSelectedMenuId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [previewOverlayMenu, setPreviewOverlayMenu] = useState<DigitalMenu | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const isAdminEmail = Boolean(user && isStudioAdminEmail(user.email));
  const isAdmin = Boolean(isAdminEmail && user?.emailVerified);

  // Standalone Admin Portal route (/admin) — completely separated from the public website
  const [isAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return /^\/admin\/?$/i.test(window.location.pathname);
  });
  const [loadingAdminKeys, setLoadingAdminKeys] = useState(false);

  // Public customer menu route (?menu=<slug>) — customers scanning QR codes do not need accounts
  const [publicSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('menu');
  });
  const [publicMenu, setPublicMenu] = useState<DigitalMenu | null>(null);
  const [publicLoading, setPublicLoading] = useState(Boolean(publicSlug));

  const effectiveLang = user ? profile.language : language;
  const dict = getDict(effectiveLang);
  const limits = getPlanLimits(profile.plan);

  const showNotice = useCallback((msg: string) => {
    setNoticeMessage(msg);
    window.setTimeout(() => {
      setNoticeMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Purge any legacy unauthenticated demo cache from earlier sessions
  useEffect(() => {
    try {
      window.localStorage.removeItem('krd-menu-studio-v1');
      window.localStorage.removeItem('krd-menu-studio-keys-v1');
    } catch {
      // ignore storage errors
    }
  }, []);

  // Sync HTML dir/lang & persist preferred UI language
  useEffect(() => {
    document.documentElement.lang = effectiveLang;
    document.documentElement.dir = effectiveLang === 'ckb' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, effectiveLang);
    } catch {
      // ignore
    }
  }, [effectiveLang]);

  // Listen to Firebase Auth state & complete redirect or magic-link sign-in
  useEffect(() => {
    const handleAuthBootError = (err: unknown) => {
      const currentLang: AppLanguage = document.documentElement.lang === 'en' ? 'en' : 'ckb';
      const msg = formatAuthErrorMessage(err, currentLang);
      setAuthError(msg);
      setNoticeMessage(msg);
    };
    completeGoogleRedirectSignIn().catch(handleAuthBootError);
    completeMagicEmailLinkSignIn().catch(handleAuthBootError);
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthError(null);
      } else {
        setMenus([]);
        setMenuVisits([]);
        setActivationKeys([]);
        setSelectedMenuId('');
        setActiveView('dashboard');
        setWorkspaceLoading(false);
      }
    });
    return unsub;
  }, []);

  // Fetch published public menu from Firestore when ?menu=<slug> is present & record real visit analytics
  useEffect(() => {
    if (!publicSlug) return;
    let active = true;
    fetchPublishedMenuBySlug(publicSlug)
      .then((found) => {
        if (!active) return;
        const resolved = found ?? SHOWCASE_TEMPLATES.find((m) => m.slug === publicSlug) ?? null;
        setPublicMenu(resolved);
        setPublicLoading(false);
        if (found) {
          void recordMenuVisitCloud(found.id);
        }
      })
      .catch(() => {
        if (active) {
          const fallback = SHOWCASE_TEMPLATES.find((m) => m.slug === publicSlug) ?? null;
          setPublicMenu(fallback);
          setPublicLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [publicSlug]);

  // Hydrate real cloud workspace strictly when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setWorkspaceLoading(true);
    (async () => {
      try {
        const cloudProfile = await loadOrCreateProfile(
          user.uid,
          user.displayName || 'KRD Menu Studio',
          user.photoURL
        );
        const cloudMenus = await fetchOwnerMenusCloud(user.uid);
        if (!active) return;
        setProfile(cloudProfile);
        setLanguage(cloudProfile.language);
        setMenus(cloudMenus);
        setSelectedMenuId(cloudMenus[0]?.id ?? '');

        if (cloudMenus.length > 0) {
          fetchOwnerMenuVisitsCloud(cloudMenus.map((m) => m.id))
            .then((cloudVisits) => {
              if (active) setMenuVisits(cloudVisits);
            })
            .catch(() => {});
        } else {
          setMenuVisits([]);
        }

        if (isStudioAdminEmail(user.email) && user.emailVerified) {
          const cloudKeys = await fetchActivationKeysCloud();
          if (active) setActivationKeys(cloudKeys);
        } else {
          setActivationKeys([]);
        }
      } catch {
        if (active) {
          showNotice(
            effectiveLang === 'ckb'
              ? 'کێشە لە پەیوەندی Cloud ڕوویدا'
              : 'Could not sync with cloud workspace'
          );
        }
      } finally {
        if (active) setWorkspaceLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user, showNotice]);

  const handleRefreshVisits = useCallback(async () => {
    if (!user || menus.length === 0) {
      setMenuVisits([]);
      return;
    }
    setLoadingVisits(true);
    try {
      const cloudVisits = await fetchOwnerMenuVisitsCloud(menus.map((m) => m.id));
      setMenuVisits(cloudVisits);
    } catch {
      // keep existing visits on transient network error
    } finally {
      setLoadingVisits(false);
    }
  }, [user, menus]);

  const selectedMenu = useMemo(
    () => menus.find((m) => m.id === selectedMenuId) ?? menus[0] ?? null,
    [menus, selectedMenuId]
  );

  const filteredDashboardMenus = useMemo(
    () => filterMenus(menus, searchQuery, 'all'),
    [menus, searchQuery]
  );

  const handleUpdatePreferences = useCallback(
    (partial: ProfileEditableFields) => {
      if (partial.language) {
        setLanguage(partial.language);
      }
      if (!user) return;
      setProfile((prev) => {
        const next: WorkspaceProfile = {
          ...prev,
          ...partial,
          updatedAt: new Date().toISOString(),
        };
        saveProfilePreferencesCloud({
          uid: user.uid,
          businessName: next.businessName,
          displayName: next.displayName,
          phone: next.phone,
          city: next.city,
          bio: next.bio,
          photoUrl: next.photoUrl,
          language: next.language,
          currency: next.currency,
        }).catch(() => {});
        return next;
      });
    },
    [user]
  );

  const handleDowngradeToFree = useCallback(async () => {
    if (!user) return;
    setProfile((prev) => ({
      ...prev,
      plan: 'free',
      activeLicenseKey: undefined,
      licenseActivatedAt: undefined,
      licenseExpiresAt: undefined,
      updatedAt: new Date().toISOString(),
    }));
    try {
      await downgradeToFreeCloud(user.uid);
    } catch {
      showNotice(
        profile.language === 'ckb'
          ? 'کێشە لە گۆڕینی پلان لە Cloud ڕوویدا'
          : 'Failed to update plan in Cloud'
      );
    }
  }, [user, showNotice, profile.language]);

  const handleRedeemKey = useCallback(
    async (rawCode: string): Promise<RedeemResult> => {
      if (!user) return { ok: false, reason: 'not_found' };
      try {
        const res = await redeemActivationKeyCloud(
          rawCode,
          user.uid,
          user.email ?? user.uid
        );
        if (!res.ok) {
          return { ok: false, reason: res.reason };
        }
        setProfile((prev) => ({
          ...prev,
          plan: res.plan!,
          activeLicenseKey: res.code,
          licenseActivatedAt: res.activatedAt,
          licenseExpiresAt: res.expiresAt,
          updatedAt: new Date().toISOString(),
        }));
        if (isAdmin) {
          fetchActivationKeysCloud()
            .then((keys) => setActivationKeys(keys))
            .catch(() => {});
        }
        showNotice(dict.licensing.successActivated);
        return { ok: true, plan: res.plan };
      } catch {
        return { ok: false, reason: 'not_found' };
      }
    },
    [user, isAdmin, showNotice, dict.licensing.successActivated]
  );

  const handleGenerateKey = useCallback(
    async (
      plan: PaidPlanId,
      durationDays: number,
      note: string
    ): Promise<ActivationKeyRecord | null> => {
      if (!user || !isAdmin) return null;
      const code = generateActivationKeyCode(plan);
      const nowIso = new Date().toISOString();
      const record: ActivationKeyRecord = {
        id: code,
        code,
        plan,
        durationDays,
        status: 'unused',
        note,
        createdBy: user.uid,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      try {
        await createActivationKeyCloud(record);
        setActivationKeys((prev) => [record, ...prev]);
        return record;
      } catch {
        showNotice(
          effectiveLang === 'ckb'
            ? 'کێشە لە دروستکردنی کلیل لە Cloud'
            : 'Failed to create activation key in Cloud'
        );
        return null;
      }
    },
    [user, isAdmin, showNotice, effectiveLang]
  );

  const handleRevokeKey = useCallback(
    async (code: string) => {
      if (!user || !isAdmin) return;
      const nowIso = new Date().toISOString();
      setActivationKeys((prev) =>
        prev.map((k) =>
          k.code === code && k.status === 'unused'
            ? { ...k, status: 'revoked', updatedAt: nowIso }
            : k
        )
      );
      await revokeActivationKeyCloud(code).catch(() => {});
    },
    [user, isAdmin]
  );

  const handleDeleteKey = useCallback(
    async (code: string) => {
      if (!user || !isAdmin) return;
      await deleteActivationKeyCloud(code).catch(() => {});
      setActivationKeys((prev) => prev.filter((k) => k.code !== code));
    },
    [user, isAdmin]
  );

  const handleRefreshAdminKeys = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoadingAdminKeys(true);
    try {
      const cloudKeys = await fetchActivationKeysCloud();
      setActivationKeys(cloudKeys);
    } catch {
      // ignore refresh error
    } finally {
      setLoadingAdminKeys(false);
    }
  }, [user, isAdmin]);

  const handleToggleLanguage = () => {
    const nextLang: AppLanguage = effectiveLang === 'ckb' ? 'en' : 'ckb';
    setLanguage(nextLang);
    if (user) {
      handleUpdatePreferences({ language: nextLang });
    }
  };

  const handleNavigate = (view: AppView) => {
    if ((view === 'categories' || view === 'products') && selectedMenu) {
      setEditorInitialTab(view);
      setActiveView('editor');
      return;
    }
    if (view === 'analytics') {
      void handleRefreshVisits();
    }
    setActiveView(view);
  };

  const handleRequestAddMenu = () => {
    if (!canCreateMenu(profile.plan, menus.length)) {
      showNotice(dict.plans.limitReachedMenu);
      setActiveView('settings');
      return;
    }
    setCreateModalOpen(true);
  };

  const handleCreateMenu = async (newMenu: DigitalMenu) => {
    if (!user) return;
    const stamped: DigitalMenu = {
      ...newMenu,
      ownerId: user.uid,
      categories: newMenu.categories.map((c) => ({ ...c, ownerId: user.uid })),
      items: newMenu.items.map((i) => ({ ...i, ownerId: user.uid })),
    };
    setMenus((prev) => [stamped, ...prev]);
    setSelectedMenuId(stamped.id);
    setEditorInitialTab('products');
    setActiveView('editor');
    createFullMenuCloud(stamped).catch(() =>
      showNotice(
        profile.language === 'ckb'
          ? 'کێشە لە پاشەکەوتکردنی مێنوو لە Cloud.'
          : 'Failed to save new menu to Cloud.'
      )
    );
  };

  const handleDuplicateMenu = (source: DigitalMenu) => {
    if (!user) return;
    if (!canCreateMenu(profile.plan, menus.length)) {
      showNotice(dict.plans.limitReachedMenu);
      setActiveView('settings');
      return;
    }
    const now = new Date().toISOString();
    const newId = `menu-${Date.now().toString(36)}`;
    const catMap = new Map<string, string>();
    const newCats = source.categories.map((c, idx) => {
      const cid = `cat-${Date.now().toString(36)}-${idx}`;
      catMap.set(c.id, cid);
      return {
        ...c,
        id: cid,
        ownerId: user.uid,
        menuId: newId,
        createdAt: now,
        updatedAt: now,
      };
    });
    const newItems = source.items.map((it, idx) => ({
      ...it,
      id: `item-${Date.now().toString(36)}-${idx}`,
      ownerId: user.uid,
      menuId: newId,
      categoryId: catMap.get(it.categoryId) ?? newCats[0]?.id ?? it.categoryId,
      createdAt: now,
      updatedAt: now,
    }));
    const clone: DigitalMenu = {
      ...source,
      id: newId,
      ownerId: user.uid,
      slug: `${source.slug}-${Math.floor(Math.random() * 90 + 10)}`,
      name: source.name,
      status: 'draft',
      views: 0,
      itemCount: newItems.length,
      createdAt: now,
      updatedAt: now,
      categories: newCats,
      items: newItems,
    };
    setMenus((prev) => [clone, ...prev]);
    setSelectedMenuId(clone.id);
    setEditorInitialTab('products');
    setActiveView('editor');
    createFullMenuCloud(clone).catch(() => {});
  };

  const handleUpdateMenu = (updated: DigitalMenu) => {
    if (!user) return;
    const previous = menus.find((m) => m.id === updated.id);
    setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    if (!previous) return;

    const prevCatIds = new Set(previous.categories.map((c) => c.id));
    const nextCatIds = new Set(updated.categories.map((c) => c.id));
    for (const c of updated.categories) {
      if (!prevCatIds.has(c.id)) {
        upsertCategoryCloud(c, true).catch(() => {});
      } else {
        const old = previous.categories.find((x) => x.id === c.id);
        if (
          old &&
          (old.name !== c.name ||
            old.description !== c.description ||
            old.iconKey !== c.iconKey ||
            old.sortOrder !== c.sortOrder ||
            JSON.stringify(old.translations ?? null) !== JSON.stringify(c.translations ?? null))
        ) {
          upsertCategoryCloud(c, false).catch(() => {});
        }
      }
    }
    for (const c of previous.categories) {
      if (!nextCatIds.has(c.id)) {
        deleteCategoryCloud(updated.id, c.id).catch(() => {});
      }
    }

    const prevItemIds = new Set(previous.items.map((i) => i.id));
    const nextItemIds = new Set(updated.items.map((i) => i.id));
    let itemBatchUpdatedMeta = false;
    for (const it of updated.items) {
      if (!prevItemIds.has(it.id)) {
        itemBatchUpdatedMeta = true;
        upsertItemCloud(it, true, updated.items.length).catch(() => {});
      } else {
        const old = previous.items.find((x) => x.id === it.id);
        if (
          old &&
          (old.name !== it.name ||
            old.price !== it.price ||
            old.description !== it.description ||
            old.available !== it.available ||
            old.featured !== it.featured ||
            old.imagePreset !== it.imagePreset ||
            old.imageUrl !== it.imageUrl ||
            old.categoryId !== it.categoryId ||
            JSON.stringify(old.translations ?? null) !== JSON.stringify(it.translations ?? null))
        ) {
          upsertItemCloud(it, false).catch(() => {});
        }
      }
    }
    for (const it of previous.items) {
      if (!nextItemIds.has(it.id)) {
        itemBatchUpdatedMeta = true;
        deleteItemCloud(updated.id, it.id, updated.items.length).catch(() => {});
      }
    }

    const metaChanged =
      previous.slug !== updated.slug ||
      previous.name !== updated.name ||
      previous.subtitle !== updated.subtitle ||
      previous.businessType !== updated.businessType ||
      previous.themeId !== updated.themeId ||
      previous.customAccent !== updated.customAccent ||
      previous.currency !== updated.currency ||
      previous.language !== updated.language ||
      JSON.stringify(previous.enabledLanguages ?? null) !==
        JSON.stringify(updated.enabledLanguages ?? null) ||
      JSON.stringify(previous.translations ?? null) !==
        JSON.stringify(updated.translations ?? null) ||
      previous.status !== updated.status ||
      previous.coverPreset !== updated.coverPreset ||
      previous.address !== updated.address ||
      previous.phone !== updated.phone ||
      JSON.stringify(previous.designOptions ?? null) !==
        JSON.stringify(updated.designOptions ?? null) ||
      (!itemBatchUpdatedMeta && previous.items.length !== updated.items.length);

    if (metaChanged) {
      updateMenuMetaCloud(updated).catch(() => {});
    }
  };

  const handleDeleteMenu = (menuId: string) => {
    if (!user) return;
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    setMenus((prev) => prev.filter((m) => m.id !== menuId));
    if (selectedMenuId === menuId) {
      const remaining = menus.filter((m) => m.id !== menuId);
      setSelectedMenuId(remaining[0]?.id ?? '');
    }
    deleteMenuCloud(target).catch(() => {});
  };

  const handleAdminSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = formatAuthErrorMessage(err, effectiveLang);
      setAuthError(msg);
      showNotice(msg);
    }
  };

  const handleAdminEmailSignIn = async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailPassword(email, password);
    } catch (err) {
      const msg = formatAuthErrorMessage(err, effectiveLang);
      setAuthError(msg);
      showNotice(msg);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setProfile(createEmptyProfile(language));
      setMenus([]);
      setMenuVisits([]);
      setActivationKeys([]);
      setSelectedMenuId('');
      setActiveView('dashboard');
    } catch {
      // ignore
    }
  };

  // Dedicated Standalone Admin Portal (/admin) — never linked inside the main website
  if (isAdminRoute) {
    return (
      <>
        <AdminPortalView
          language={effectiveLang}
          onToggleLanguage={handleToggleLanguage}
          authReady={authReady}
          isSignedIn={Boolean(user)}
          isAdmin={isAdmin}
          isAdminEmail={isAdminEmail}
          emailVerified={Boolean(user?.emailVerified)}
          userEmail={user?.email}
          activationKeys={activationKeys}
          loadingKeys={loadingAdminKeys}
          onRefreshKeys={handleRefreshAdminKeys}
          onGenerateKey={handleGenerateKey}
          onRevokeKey={handleRevokeKey}
          onDeleteKey={handleDeleteKey}
          onSignIn={handleAdminSignIn}
          onEmailSignIn={handleAdminEmailSignIn}
          onSignOut={handleSignOut}
          authError={authError}
        />
        <OfflineIndicator language={effectiveLang} />
      </>
    );
  }

  // Dedicated Public Customer QR Menu view (?menu=<slug>)
  if (publicSlug) {
    if (publicLoading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F6F1E9] text-[#6C5A4C]">
          Loading menu...
        </div>
      );
    }
    if (!publicMenu) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F1E9] p-6 text-center text-[#24160F]">
          <h1 className="font-serif-luxury text-2xl font-bold">KRD Menu Studio</h1>
          <p className="mt-2 text-sm text-[#6C5A4C]">
            مێنووی داواکراو نەدۆزرایەوە یان بڵاونەکراوەتەوە.
          </p>
          <a
            href="/"
            className="btn-brass mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            گەڕانەوە بۆ ستۆدیۆ
          </a>
        </div>
      );
    }
    return <MobileMenuPreview menu={publicMenu} fullPage showWatermark />;
  }

  // Wait for Firebase Auth check before rendering anything — prevents unauthenticated flashes
  if (!authReady) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#21130C] px-4 text-[#FAF3E6]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 30%, rgba(212,167,84,0.18) 0%, rgba(33,19,12,0) 58%)',
        }}
      >
        <BrandMark size="lg" light />
        <div className="flex items-center gap-2 text-[13px] text-[#D8C7B0]">
          <Loader2 className="h-4 w-4 animate-spin text-[#DFB86B]" />
          <span>{effectiveLang === 'ckb' ? 'چاوەڕوانی پشکنینی هەژمار...' : 'Checking your session...'}</span>
        </div>
      </div>
    );
  }

  // Mandatory Authentication Gate — no guest mode, no demo data, no studio access without an account
  if (!user) {
    return (
      <>
        <AuthGateScreen
          language={language}
          onToggleLanguage={handleToggleLanguage}
          initialError={authError}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  return (
    <div className="flex min-h-dvh w-full overflow-x-clip bg-[#F6F1E9] text-[#24160F]">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigate}
        language={profile.language}
        planId={profile.plan}
        menuCount={menus.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Responsive Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E6DCCD] bg-[#FAF6F0]/95 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open menu navigation"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6DCCD] bg-white text-[#24160F] lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>

              {/* Compact Brand on Mobile (when Sidebar is collapsed) */}
              <div className="min-w-0 md:hidden">
                <BrandMark size="sm" light={false} hideSubtitleOnMobile />
              </div>

              {/* Inline Search on Tablet/Desktop */}
              <div className="relative hidden flex-1 max-w-md md:block">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F7C6B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={dict.searchPlaceholder}
                  aria-label={dict.searchPlaceholder}
                  className="w-full rounded-xl border border-[#E6DCCD] bg-white py-2 ps-10 pe-3.5 text-[13px] text-[#24160F] placeholder:text-[#9A8877] focus:border-[#B0843B] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                aria-label={dict.searchPlaceholder}
                aria-expanded={mobileSearchOpen}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors md:hidden ${
                  mobileSearchOpen || searchQuery
                    ? 'border-[#B0843B] bg-[#FBF1DE] text-[#805C22]'
                    : 'border-[#E2D6C5] bg-white text-[#3D2B20] hover:bg-[#F3ECE1]'
                }`}
              >
                <Search className="h-4 w-4" />
              </button>

              <PWAInstallButton
                language={profile.language}
                alwaysShowGuideFallback
                compactOnMobile
              />

              <button
                type="button"
                onClick={handleToggleLanguage}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#E2D6C5] bg-white px-2.5 text-[12px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1] sm:h-auto sm:px-3 sm:py-2 sm:text-[12.5px]"
              >
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#A67B35]" />
                <span>{profile.language === 'ckb' ? 'EN' : 'کوردی'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveView('profile')}
                aria-label={dict.nav.profile}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#E2D6C5] bg-white px-1.5 text-[12.5px] font-medium text-[#24160F] whitespace-nowrap transition-colors hover:bg-[#F3ECE1] sm:h-auto sm:px-3 sm:py-1.5"
              >
                {profile.photoUrl || user.photoURL ? (
                  <img
                    src={profile.photoUrl || user.photoURL || ''}
                    alt={profile.displayName || user.displayName || profile.businessName}
                    className="h-7 w-7 shrink-0 rounded-full border border-[#DFC592] object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3A2417] text-[11px] font-bold text-[#E6C782]">
                    {(profile.displayName || user.displayName || profile.businessName)
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-[120px] truncate sm:inline">
                  {profile.displayName || user.displayName || profile.businessName}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Mobile Search Strip */}
          {mobileSearchOpen && (
            <div className="border-t border-[#ECE2D4] px-3.5 py-2.5 md:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F7C6B]" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={dict.searchPlaceholder}
                  aria-label={dict.searchPlaceholder}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white py-2 ps-10 pe-3.5 text-[14px] text-[#24160F] placeholder:text-[#9A8877] focus:border-[#B0843B] focus:outline-none"
                />
              </div>
            </div>
          )}
        </header>

        {/* Quiet inline notice banner */}
        {noticeMessage && (
          <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#DFC592] bg-[#FBF1DE] px-4 py-2.5 text-[13px] font-medium text-[#5E3E0F] sm:mx-6">
            <span>{noticeMessage}</span>
            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              aria-label={dict.common.close}
              className="text-[#7A541C] hover:text-[#24160F]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 p-4 sm:p-6">
          {workspaceLoading ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-[#6C5A4C]">
              <Loader2 className="h-6 w-6 animate-spin text-[#B0843B]" />
              <span className="text-[13.5px]">
                {profile.language === 'ckb'
                  ? 'بارکردنی مێنووەکانت لە هەور...'
                  : 'Loading your studio workspace...'}
              </span>
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && (
                <DashboardView
                  menus={filteredDashboardMenus}
                  visits={menuVisits}
                  selectedMenu={selectedMenu}
                  language={profile.language}
                  showWatermark={!limits.removeWatermark}
                  onAddMenu={handleRequestAddMenu}
                  onSelectMenu={setSelectedMenuId}
                  onEditMenu={(id) => {
                    setSelectedMenuId(id);
                    setEditorInitialTab('products');
                    setActiveView('editor');
                  }}
                  onOpenQr={(id) => {
                    setSelectedMenuId(id);
                    setActiveView('qr');
                  }}
                  onDeleteMenu={handleDeleteMenu}
                  onOpenCustomerView={(m) => setPreviewOverlayMenu(m)}
                />
              )}

              {activeView === 'menus' && (
                <MenusListView
                  menus={menus}
                  language={profile.language}
                  planId={profile.plan}
                  searchQuery={searchQuery}
                  onAddMenu={handleRequestAddMenu}
                  onEditMenu={(id) => {
                    setSelectedMenuId(id);
                    setEditorInitialTab('products');
                    setActiveView('editor');
                  }}
                  onOpenQr={(id) => {
                    setSelectedMenuId(id);
                    setActiveView('qr');
                  }}
                  onDuplicateMenu={handleDuplicateMenu}
                  onDeleteMenu={handleDeleteMenu}
                  onOpenCustomerView={(m) => setPreviewOverlayMenu(m)}
                  onUpgradePrompt={() => setActiveView('settings')}
                />
              )}

              {activeView === 'editor' && selectedMenu && (
                <MenuEditorView
                  key={`${selectedMenu.id}-${editorInitialTab}`}
                  menu={selectedMenu}
                  initialTab={editorInitialTab}
                  language={profile.language}
                  planId={profile.plan}
                  onBack={() => setActiveView('menus')}
                  onUpdateMenu={handleUpdateMenu}
                  onOpenCustomerView={(m) => setPreviewOverlayMenu(m)}
                  onUpgradePrompt={() => {
                    showNotice(dict.plans.limitReachedTitle);
                    setActiveView('settings');
                  }}
                />
              )}

              {activeView === 'design' && (
                <DesignStudioView
                  menus={menus}
                  selectedMenu={selectedMenu}
                  language={profile.language}
                  planId={profile.plan}
                  onSelectMenu={setSelectedMenuId}
                  onUpdateMenu={handleUpdateMenu}
                  onUpgradePrompt={() => {
                    showNotice(dict.design.proRequired);
                    setActiveView('settings');
                  }}
                />
              )}

              {activeView === 'qr' && (
                <QrStudioView
                  menus={menus}
                  selectedMenu={selectedMenu}
                  language={profile.language}
                  planId={profile.plan}
                  onSelectMenu={setSelectedMenuId}
                  onOpenCustomerView={(m) => setPreviewOverlayMenu(m)}
                  onUpgradePrompt={() => {
                    showNotice(dict.design.proRequired);
                    setActiveView('settings');
                  }}
                />
              )}

              {activeView === 'analytics' && (
                <AnalyticsView
                  menus={menus}
                  visits={menuVisits}
                  loadingVisits={loadingVisits}
                  onRefreshVisits={handleRefreshVisits}
                  onOpenQr={(id) => {
                    setSelectedMenuId(id);
                    setActiveView('qr');
                  }}
                  language={profile.language}
                />
              )}

              {activeView === 'profile' && (
                <ProfileView
                  profile={profile}
                  menus={menus}
                  user={user}
                  onSaveProfile={handleUpdatePreferences}
                  onSignOut={handleSignOut}
                  onOpenPlans={() => setActiveView('settings')}
                />
              )}

              {activeView === 'settings' && (
                <PlansSettingsView
                  profile={profile}
                  menuCount={menus.length}
                  userEmail={user.email}
                  onUpdatePreferences={handleUpdatePreferences}
                  onDowngradeToFree={handleDowngradeToFree}
                  onRedeemKey={handleRedeemKey}
                  onSignOut={handleSignOut}
                />
              )}

              {activeView === 'about' && <AboutView language={profile.language} />}
            </>
          )}
        </main>
      </div>

      <OfflineIndicator language={profile.language} />

      {/* Create Menu Dialog */}
      <CreateMenuModal
        open={createModalOpen}
        language={profile.language}
        planId={profile.plan}
        ownerId={user.uid}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateMenu}
        onUpgradePrompt={() => {
          setCreateModalOpen(false);
          setActiveView('settings');
        }}
      />

      {/* Fullscreen Customer Menu Preview Modal — Edge-to-Edge on Mobile, Phone Frame on Desktop */}
      {previewOverlayMenu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-0 backdrop-blur-[2px] sm:p-4"
          onClick={() => setPreviewOverlayMenu(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#261810] shadow-2xl sm:h-auto sm:max-h-[92dvh] sm:max-w-[430px] sm:rounded-[28px] sm:border-[5px] sm:border-[#261810]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto my-1.5 hidden h-1.5 w-14 shrink-0 rounded-full bg-[#3E2B20] sm:block" />
            <button
              type="button"
              onClick={() => setPreviewOverlayMenu(null)}
              aria-label={dict.common.close}
              className="fixed end-3.5 top-3.5 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white shadow-lg hover:bg-black/90 sm:absolute sm:end-3 sm:top-3 sm:h-9 sm:w-9"
            >
              <X className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
            </button>
            <div className="flex-1 overflow-y-auto sm:rounded-[22px]">
              <MobileMenuPreview
                menu={previewOverlayMenu}
                frameless
                showWatermark={!limits.removeWatermark}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioApp />
    </ErrorBoundary>
  );
}
