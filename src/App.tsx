/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Globe, LogIn, Menu as MenuIcon, Search, X } from 'lucide-react';
import type {
  ActivationKeyRecord,
  AppLanguage,
  AppView,
  DigitalMenu,
  EditorTab,
  PaidPlanId,
  WorkspaceProfile,
} from './types';
import { getDict } from './utils/i18n';
import {
  INITIAL_DEMO_KEYS,
  STUDIO_ADMIN_EMAIL,
  generateActivationKeyCode,
  redeemActivationKeyLocal,
} from './utils/licenses';
import { canCreateMenu, filterMenus, getPlanLimits } from './utils/plans';
import { SEED_MENUS } from './utils/seedData';
import {
  auth,
  completeGoogleRedirectSignIn,
  createActivationKeyCloud,
  createFullMenuCloud,
  deleteActivationKeyCloud,
  deleteCategoryCloud,
  deleteItemCloud,
  deleteMenuCloud,
  downgradeToFreeCloud,
  fetchActivationKeysCloud,
  fetchOwnerMenusCloud,
  fetchPublishedMenuBySlug,
  formatAuthErrorMessage,
  loadOrCreateProfile,
  redeemActivationKeyCloud,
  revokeActivationKeyCloud,
  saveProfilePreferencesCloud,
  signInWithGoogle,
  signOutUser,
  updateMenuMetaCloud,
  upsertCategoryCloud,
  upsertItemCloud,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { MenusListView } from './components/MenusListView';
import { MenuEditorView } from './components/MenuEditorView';
import { DesignStudioView } from './components/DesignStudioView';
import { QrStudioView } from './components/QrStudioView';
import { AnalyticsView } from './components/AnalyticsView';
import { AiArchitectView } from './components/AiArchitectView';
import { PlansSettingsView, type RedeemResult } from './components/PlansSettingsView';
import { AdminPortalView } from './components/AdminPortalView';
import { CreateMenuModal } from './components/CreateMenuModal';
import { MobileMenuPreview } from './components/MobileMenuPreview';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const STORAGE_KEY = 'krd-menu-studio-v1';
const KEYS_STORAGE_KEY = 'krd-menu-studio-keys-v1';

interface PersistedLocalState {
  profile: WorkspaceProfile;
  menus: DigitalMenu[];
}

function getInitialLocalKeys(): ActivationKeyRecord[] {
  try {
    const raw = window.localStorage.getItem(KEYS_STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_KEYS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return INITIAL_DEMO_KEYS;
    return parsed as ActivationKeyRecord[];
  } catch {
    return INITIAL_DEMO_KEYS;
  }
}

function getInitialLocalState(): PersistedLocalState {
  const defaultProfile: WorkspaceProfile = {
    uid: 'demo-studio',
    businessName: 'KRD Menu Studio',
    plan: 'free',
    language: 'ckb',
    currency: 'IQD',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { profile: defaultProfile, menus: SEED_MENUS };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedLocalState>;
    if (!parsed || !Array.isArray(parsed.menus) || !parsed.profile) {
      return { profile: defaultProfile, menus: SEED_MENUS };
    }
    return {
      profile: {
        ...defaultProfile,
        ...parsed.profile,
      },
      menus: parsed.menus,
    };
  } catch {
    return { profile: defaultProfile, menus: SEED_MENUS };
  }
}

function StudioApp() {
  const initial = useMemo(() => getInitialLocalState(), []);
  const [profile, setProfile] = useState<WorkspaceProfile>(initial.profile);
  const [menus, setMenus] = useState<DigitalMenu[]>(initial.menus);
  const [activationKeys, setActivationKeys] = useState<ActivationKeyRecord[]>(() =>
    getInitialLocalKeys()
  );
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [editorInitialTab, setEditorInitialTab] = useState<EditorTab>('products');
  const [selectedMenuId, setSelectedMenuId] = useState<string>(initial.menus[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [previewOverlayMenu, setPreviewOverlayMenu] = useState<DigitalMenu | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const isAdmin = Boolean(
    user &&
      user.email?.toLowerCase() === STUDIO_ADMIN_EMAIL.toLowerCase() &&
      user.emailVerified
  );

  // Standalone Admin Portal route (/admin) — completely separated from the public website
  const [isAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return /^\/admin\/?$/i.test(window.location.pathname);
  });
  const [loadingAdminKeys, setLoadingAdminKeys] = useState(false);

  // Public customer menu route (?menu=<slug>)
  const [publicSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('menu');
  });
  const [publicMenu, setPublicMenu] = useState<DigitalMenu | null>(null);
  const [publicLoading, setPublicLoading] = useState(Boolean(publicSlug));

  const dict = getDict(profile.language);
  const limits = getPlanLimits(profile.plan);

  const showNotice = useCallback((msg: string) => {
    setNoticeMessage(msg);
    window.setTimeout(() => {
      setNoticeMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Sync HTML dir/lang for Kurdish RTL & English LTR
  useEffect(() => {
    document.documentElement.lang = profile.language;
    document.documentElement.dir = profile.language === 'ckb' ? 'rtl' : 'ltr';
  }, [profile.language]);

  // Persist local preview state when signed out
  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, menus }));
    } catch {
      // ignore storage quota errors
    }
  }, [profile, menus, user]);

  // Persist local demo activation keys when signed out
  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(activationKeys));
    } catch {
      // ignore storage quota errors
    }
  }, [activationKeys, user]);

  // Listen to Firebase Auth state & complete redirect sign-in (mobile/PWA/Vercel fallback)
  useEffect(() => {
    completeGoogleRedirectSignIn().catch((err) => {
      const currentLang: AppLanguage = document.documentElement.lang === 'en' ? 'en' : 'ckb';
      const msg = formatAuthErrorMessage(err, currentLang);
      setAuthError(msg);
      setNoticeMessage(msg);
    });
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) setAuthError(null);
    });
    return unsub;
  }, []);

  // Fetch public menu when ?menu=<slug> is present
  useEffect(() => {
    if (!publicSlug) return;
    let active = true;
    const localMatch = menus.find((m) => m.slug === publicSlug);
    if (localMatch) {
      setPublicMenu(localMatch);
      setPublicLoading(false);
      return;
    }
    fetchPublishedMenuBySlug(publicSlug)
      .then((found) => {
        if (active) {
          setPublicMenu(found);
          setPublicLoading(false);
        }
      })
      .catch(() => {
        if (active) setPublicLoading(false);
      });
    return () => {
      active = false;
    };
  }, [publicSlug, menus]);

  // Hydrate cloud workspace when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    (async () => {
      try {
        const cloudProfile = await loadOrCreateProfile(
          user.uid,
          user.displayName || 'KRD Menu Studio'
        );
        const cloudMenus = await fetchOwnerMenusCloud(user.uid);
        if (!active) return;
        setProfile(cloudProfile);
        if (cloudMenus.length > 0) {
          setMenus(cloudMenus);
          setSelectedMenuId(cloudMenus[0].id);
        } else {
          setMenus([]);
          setSelectedMenuId('');
        }
        if (
          user.email?.toLowerCase() === STUDIO_ADMIN_EMAIL.toLowerCase() &&
          user.emailVerified
        ) {
          const cloudKeys = await fetchActivationKeysCloud();
          if (active) setActivationKeys(cloudKeys);
        } else {
          setActivationKeys([]);
        }
      } catch {
        showNotice(
          profile.language === 'ckb'
            ? 'کێشە لە پەیوەندی Cloud ڕوویدا'
            : 'Could not sync with cloud workspace'
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user, showNotice, profile.language]);

  const selectedMenu = useMemo(
    () => menus.find((m) => m.id === selectedMenuId) ?? menus[0] ?? null,
    [menus, selectedMenuId]
  );

  const filteredDashboardMenus = useMemo(
    () => filterMenus(menus, searchQuery, 'all'),
    [menus, searchQuery]
  );

  const handleUpdatePreferences = useCallback(
    (partial: Pick<Partial<WorkspaceProfile>, 'businessName' | 'language' | 'currency'>) => {
      setProfile((prev) => {
        const next: WorkspaceProfile = {
          ...prev,
          ...partial,
          updatedAt: new Date().toISOString(),
        };
        if (user) {
          saveProfilePreferencesCloud({
            uid: user.uid,
            businessName: next.businessName,
            language: next.language,
            currency: next.currency,
          }).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const handleDowngradeToFree = useCallback(async () => {
    setProfile((prev) => ({
      ...prev,
      plan: 'free',
      activeLicenseKey: undefined,
      licenseActivatedAt: undefined,
      licenseExpiresAt: undefined,
      updatedAt: new Date().toISOString(),
    }));
    if (user) {
      try {
        await downgradeToFreeCloud(user.uid);
      } catch {
        showNotice(
          profile.language === 'ckb'
            ? 'کێشە لە گۆڕینی پلان لە Cloud ڕوویدا'
            : 'Failed to update plan in Cloud'
        );
      }
    }
  }, [user, showNotice, profile.language]);

  const handleRedeemKey = useCallback(
    async (rawCode: string): Promise<RedeemResult> => {
      if (user) {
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
      }

      const localOutcome = redeemActivationKeyLocal(
        activationKeys,
        rawCode,
        'demo-studio',
        'local-preview'
      );
      if (!localOutcome.ok || !localOutcome.record) {
        return { ok: false, reason: localOutcome.reason };
      }
      setActivationKeys(localOutcome.updatedKeys);
      setProfile((prev) => ({
        ...prev,
        plan: localOutcome.record!.plan,
        activeLicenseKey: localOutcome.record!.code,
        licenseActivatedAt: localOutcome.record!.redeemedAt,
        licenseExpiresAt: localOutcome.record!.expiresAt,
        updatedAt: new Date().toISOString(),
      }));
      showNotice(dict.licensing.successActivated);
      return { ok: true, plan: localOutcome.record.plan };
    },
    [user, isAdmin, activationKeys, showNotice, dict.licensing.successActivated]
  );

  const handleGenerateKey = useCallback(
    async (
      plan: PaidPlanId,
      durationDays: number,
      note: string
    ): Promise<ActivationKeyRecord | null> => {
      const code = generateActivationKeyCode(plan);
      const nowIso = new Date().toISOString();
      const record: ActivationKeyRecord = {
        id: code,
        code,
        plan,
        durationDays,
        status: 'unused',
        note,
        createdBy: user ? user.uid : 'demo-admin',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (user) {
        if (!isAdmin) return null;
        try {
          await createActivationKeyCloud(record);
          setActivationKeys((prev) => [record, ...prev]);
          return record;
        } catch {
          showNotice(
            profile.language === 'ckb'
              ? 'کێشە لە دروستکردنی کلیل لە Cloud'
              : 'Failed to create activation key in Cloud'
          );
          return null;
        }
      }
      setActivationKeys((prev) => [record, ...prev]);
      return record;
    },
    [user, isAdmin, showNotice, profile.language]
  );

  const handleRevokeKey = useCallback(
    async (code: string) => {
      const nowIso = new Date().toISOString();
      setActivationKeys((prev) =>
        prev.map((k) =>
          k.code === code && k.status === 'unused'
            ? { ...k, status: 'revoked', updatedAt: nowIso }
            : k
        )
      );
      if (user && isAdmin) {
        await revokeActivationKeyCloud(code).catch(() => {});
      }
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
    const nextLang: AppLanguage = profile.language === 'ckb' ? 'en' : 'ckb';
    handleUpdatePreferences({ language: nextLang });
  };

  const handleNavigate = (view: AppView) => {
    if ((view === 'categories' || view === 'products') && selectedMenu) {
      setEditorInitialTab(view);
      setActiveView('editor');
      return;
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
    const ownerId = user ? user.uid : 'demo-studio';
    const stamped: DigitalMenu = {
      ...newMenu,
      ownerId,
      categories: newMenu.categories.map((c) => ({ ...c, ownerId })),
      items: newMenu.items.map((i) => ({ ...i, ownerId })),
    };
    setMenus((prev) => [stamped, ...prev]);
    setSelectedMenuId(stamped.id);
    setEditorInitialTab('products');
    setActiveView('editor');
    if (user) {
      createFullMenuCloud(stamped).catch(() =>
        showNotice('Failed to save new menu to Cloud.')
      );
    }
  };

  const handleDuplicateMenu = (source: DigitalMenu) => {
    if (!canCreateMenu(profile.plan, menus.length)) {
      showNotice(dict.plans.limitReachedMenu);
      setActiveView('settings');
      return;
    }
    const now = new Date().toISOString();
    const ownerId = user ? user.uid : 'demo-studio';
    const newId = `menu-${Date.now().toString(36)}`;
    const catMap = new Map<string, string>();
    const newCats = source.categories.map((c, idx) => {
      const cid = `cat-${Date.now().toString(36)}-${idx}`;
      catMap.set(c.id, cid);
      return {
        ...c,
        id: cid,
        ownerId,
        menuId: newId,
        createdAt: now,
        updatedAt: now,
      };
    });
    const newItems = source.items.map((it, idx) => ({
      ...it,
      id: `item-${Date.now().toString(36)}-${idx}`,
      ownerId,
      menuId: newId,
      categoryId: catMap.get(it.categoryId) ?? newCats[0]?.id ?? it.categoryId,
      createdAt: now,
      updatedAt: now,
    }));
    const clone: DigitalMenu = {
      ...source,
      id: newId,
      ownerId,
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
    if (user) {
      createFullMenuCloud(clone).catch(() => {});
    }
  };

  const handleUpdateMenu = (updated: DigitalMenu) => {
    const previous = menus.find((m) => m.id === updated.id);
    setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));

    if (!user || !previous) return;

    // Diff categories
    const prevCatIds = new Set(previous.categories.map((c) => c.id));
    const nextCatIds = new Set(updated.categories.map((c) => c.id));
    for (const c of updated.categories) {
      if (!prevCatIds.has(c.id)) {
        upsertCategoryCloud(c, true).catch(() => {});
      } else {
        const old = previous.categories.find((x) => x.id === c.id);
        if (old && (old.name !== c.name || old.iconKey !== c.iconKey || old.sortOrder !== c.sortOrder)) {
          upsertCategoryCloud(c, false).catch(() => {});
        }
      }
    }
    for (const c of previous.categories) {
      if (!nextCatIds.has(c.id)) {
        deleteCategoryCloud(updated.id, c.id).catch(() => {});
      }
    }

    // Diff items
    const prevItemIds = new Set(previous.items.map((i) => i.id));
    const nextItemIds = new Set(updated.items.map((i) => i.id));
    for (const it of updated.items) {
      if (!prevItemIds.has(it.id)) {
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
            old.categoryId !== it.categoryId)
        ) {
          upsertItemCloud(it, false).catch(() => {});
        }
      }
    }
    for (const it of previous.items) {
      if (!nextItemIds.has(it.id)) {
        deleteItemCloud(updated.id, it.id, updated.items.length).catch(() => {});
      }
    }

    // Meta update
    updateMenuMetaCloud(updated).catch(() => {});
  };

  const handleDeleteMenu = (menuId: string) => {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    setMenus((prev) => prev.filter((m) => m.id !== menuId));
    if (selectedMenuId === menuId) {
      const remaining = menus.filter((m) => m.id !== menuId);
      setSelectedMenuId(remaining[0]?.id ?? '');
    }
    if (user) {
      deleteMenuCloud(target).catch(() => {});
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = formatAuthErrorMessage(err, profile.language);
      setAuthError(msg);
      showNotice(msg);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      const local = getInitialLocalState();
      setProfile(local.profile);
      setMenus(local.menus);
      setActivationKeys(getInitialLocalKeys());
      setSelectedMenuId(local.menus[0]?.id ?? '');
    } catch {
      // ignore
    }
  };

  // Dedicated Standalone Admin Portal (/admin) — never linked inside the main website
  if (isAdminRoute) {
    return (
      <>
        <AdminPortalView
          language={profile.language}
          onToggleLanguage={handleToggleLanguage}
          authReady={authReady}
          isSignedIn={Boolean(user)}
          isAdmin={isAdmin}
          userEmail={user?.email}
          activationKeys={activationKeys}
          loadingKeys={loadingAdminKeys}
          onRefreshKeys={handleRefreshAdminKeys}
          onGenerateKey={handleGenerateKey}
          onRevokeKey={handleRevokeKey}
          onDeleteKey={handleDeleteKey}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          authError={authError}
        />
        <OfflineIndicator language={profile.language} />
      </>
    );
  }

  // Dedicated Public Customer QR Menu view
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

  return (
    <div className="flex min-h-screen bg-[#F6F1E9] text-[#24160F]">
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
        {/* Clean Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E6DCCD] bg-[#FAF6F0]/92 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6DCCD] bg-white text-[#24160F] lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <div className="relative flex-1 max-w-md">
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

          <div className="flex shrink-0 items-center gap-2.5">
            <PWAInstallButton language={profile.language} alwaysShowGuideFallback />
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D6C5] bg-white px-3 py-2 text-[12.5px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1]"
            >
              <Globe className="h-3.5 w-3.5 text-[#A67B35]" />
              <span>{profile.language === 'ckb' ? 'English' : 'کوردی'}</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setActiveView('settings')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2D6C5] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#24160F] whitespace-nowrap hover:bg-[#F3ECE1]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3A2417] text-[11px] font-bold text-[#E6C782]">
                  {(user.displayName || profile.businessName).slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">
                  {user.displayName || profile.businessName}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9B390] bg-[#21130C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF0DD] whitespace-nowrap hover:bg-[#311D13]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#DFB86B]" />
                <span className="hidden sm:inline">{dict.auth.signInGoogle}</span>
              </button>
            )}
          </div>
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
          {activeView === 'dashboard' && (
            <DashboardView
              menus={filteredDashboardMenus}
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
            <AnalyticsView menus={menus} language={profile.language} />
          )}

          {activeView === 'ai' && (
            <AiArchitectView
              language={profile.language}
              planId={profile.plan}
              ownerId={user ? user.uid : 'demo-studio'}
              currency={profile.currency}
              onApplyMenu={handleCreateMenu}
            />
          )}

          {activeView === 'settings' && (
            <PlansSettingsView
              profile={profile}
              menuCount={menus.length}
              isSignedIn={Boolean(user)}
              userEmail={user?.email}
              onUpdatePreferences={handleUpdatePreferences}
              onDowngradeToFree={handleDowngradeToFree}
              onRedeemKey={handleRedeemKey}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      <OfflineIndicator language={profile.language} />

      {/* Create Menu Dialog */}
      <CreateMenuModal
        open={createModalOpen}
        language={profile.language}
        planId={profile.plan}
        ownerId={user ? user.uid : 'demo-studio'}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateMenu}
        onUpgradePrompt={() => {
          setCreateModalOpen(false);
          setActiveView('settings');
        }}
      />

      {/* Fullscreen Customer Menu Preview Modal */}
      {previewOverlayMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]">
          <div className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-[30px] border-4 border-[#261810] bg-[#261810] shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewOverlayMenu(null)}
              aria-label={dict.common.close}
              className="absolute end-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="overflow-y-auto rounded-[24px]">
              <MobileMenuPreview
                menu={previewOverlayMenu}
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
