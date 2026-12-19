import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  isSignInWithEmailLink,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ActivationKeyRecord,
  DigitalMenu,
  MenuCategory,
  MenuDesignOptions,
  MenuItem,
  MenuVisitEvent,
  PaidPlanId,
  VisitorDevice,
  WorkspaceProfile,
} from '../types';
import {
  detectVisitorDevice,
  formatDateKey,
  getOrCreateVisitorId,
} from '../utils/analytics';
import { resolveDesignOptions, sanitizeDesignOptionsForCloud } from '../utils/designOptions';
import { sanitizeImageSource } from '../utils/imageUpload';
import { computeExpiryIso, isValidLicenseKeyFormat, normalizeLicenseKey } from '../utils/licenses';
import {
  normalizeMenuLanguage,
  resolveEnabledMenuLanguages,
  sanitizeLocalizedTranslationsForCloud,
  sanitizeMenuTranslationsForCloud,
} from '../utils/menuLanguages';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

const EMAIL_LINK_STORAGE_KEY = 'krd-menu-studio-email-link';

export async function signInWithGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw error;
  }
}

export async function signInWithEmailPassword(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUpWithEmailPassword(
  email: string,
  password: string,
  fullName: string
) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const trimmedName = fullName.trim().slice(0, 80);
  if (trimmedName) {
    await updateProfile(cred.user, { displayName: trimmedName }).catch(() => {});
  }
  await sendEmailVerification(cred.user).catch(() => {});
  return cred;
}

export async function sendPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function sendMagicEmailLink(email: string) {
  const cleanEmail = email.trim();
  const redirectUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/';
  await sendSignInLinkToEmail(auth, cleanEmail, {
    url: redirectUrl,
    handleCodeInApp: true,
  });
  try {
    window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, cleanEmail);
  } catch {
    // ignore storage errors
  }
}

export async function completeMagicEmailLinkSignIn() {
  if (typeof window === 'undefined') return null;
  const href = window.location.href;
  if (!isSignInWithEmailLink(auth, href)) return null;

  let storedEmail = '';
  try {
    storedEmail = window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY) ?? '';
  } catch {
    // ignore
  }
  if (!storedEmail) {
    throw { code: 'auth/missing-email-for-link' };
  }
  const result = await signInWithEmailLink(auth, storedEmail, href);
  try {
    window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch {
    // ignore
  }
  return result;
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) throw { code: 'auth/no-current-user' };
  return sendEmailVerification(auth.currentUser);
}

export async function changeAccountPassword(currentPassword: string, newPassword: string) {
  const user = auth.currentUser;
  if (!user || !user.email) throw { code: 'auth/no-current-user' };
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function syncFirebaseAuthDisplayProfile(displayName?: string, photoUrl?: string) {
  const user = auth.currentUser;
  if (!user) return;
  const payload: { displayName?: string; photoURL?: string } = {};
  if (displayName && displayName.trim()) {
    payload.displayName = displayName.trim().slice(0, 80);
  }
  if (photoUrl && /^https:\/\/.*/.test(photoUrl.trim())) {
    payload.photoURL = photoUrl.trim().slice(0, 500);
  }
  if (Object.keys(payload).length > 0) {
    await updateProfile(user, payload).catch(() => {});
  }
}

export async function completeGoogleRedirectSignIn() {
  try {
    return await getRedirectResult(auth);
  } catch (error) {
    throw error;
  }
}

export function formatAuthErrorMessage(error: unknown, language: 'ckb' | 'en'): string {
  const code = (error as { code?: string })?.code ?? '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  if (code === 'auth/unauthorized-domain') {
    return language === 'ckb'
      ? `ئەم دۆمەینە (${host}) لە Firebase ڕێگەپێنەدراوە. لە Firebase Console > Authentication > Settings > Authorized domains ئەم دۆمەینە زیاد بکە.`
      : `Domain "${host}" is not authorized in Firebase. Add it under Firebase Console > Authentication > Settings > Authorized domains.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return language === 'ckb'
      ? 'ئەم شێوازەی چوونەژوورەوە لە Firebase چالاک نەکراوە. لە Firebase Console > Authentication > Sign-in method چالاکی بکە.'
      : 'This sign-in method is not enabled yet. Enable Email/Password in Firebase Console > Authentication > Sign-in method.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return language === 'ckb'
      ? 'ئیمەیڵ یان وشەی نهێنی هەڵەیە. تکایە دووبارە بیپشکنە.'
      : 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return language === 'ckb'
      ? 'ئەم ئیمەیڵە پێشتر تۆمارکراوە. دەتوانیت ڕاستەوخۆ بچیتە ژوورەوە.'
      : 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return language === 'ckb'
      ? 'وشەی نهێنی لاوازە — لانیکەم ٦ پیت یان ژمارە بنووسە.'
      : 'Password is too weak — please use at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return language === 'ckb'
      ? 'تکایە ناونیشانی ئیمەیڵێکی دروست بنووسە.'
      : 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return language === 'ckb'
      ? 'هەوڵی زۆر دراوە. تکایە کەمێک چاوەڕێ بکە پاشان دووبارە هەوڵبدە.'
      : 'Too many attempts. Please wait a moment before trying again.';
  }
  if (code === 'auth/requires-recent-login') {
    return language === 'ckb'
      ? 'بۆ گۆڕینی وشەی نهێنی پێویستە تازە بچیتە ژوورەوە.'
      : 'Please sign in again before changing your password.';
  }
  if (code === 'auth/missing-email-for-link') {
    return language === 'ckb'
      ? 'تکایە هەمان ئامێر بەکاربهێنە کە لینکی چوونەژوورەوەکەت لێی داواکردبوو.'
      : 'Please open the sign-in link on the same browser where you requested it.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return language === 'ckb'
      ? 'پەنجەرەی چوونەژوورەوەی Google داخرا پێش تەواوبوون.'
      : 'Google sign-in popup was closed before finishing.';
  }
  if (code === 'auth/network-request-failed') {
    return language === 'ckb'
      ? 'کێشەی ئینتەرنێت هەیە، تکایە دووبارە هەوڵبدەرەوە.'
      : 'Network error during sign-in. Please try again.';
  }
  return language === 'ckb'
    ? `چوونەژوورەوە سەرکەوتوو نەبوو${code ? ` (${code})` : ''}`
    : `Sign-in failed${code ? ` (${code})` : ''}`;
}

export async function signOutUser() {
  return firebaseSignOut(auth);
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && 'toDate' in (val as Record<string, unknown>)) {
    const ts = val as { toDate?: () => Date };
    if (typeof ts.toDate === 'function') {
      return ts.toDate().toISOString();
    }
  }
  return new Date().toISOString();
}

export async function loadOrCreateProfile(
  uid: string,
  fallbackName: string,
  fallbackPhoto?: string | null
): Promise<WorkspaceProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        businessName: data.businessName,
        displayName: data.displayName ?? '',
        phone: data.phone ?? '',
        city: data.city ?? '',
        bio: data.bio ?? '',
        photoUrl: data.photoUrl ?? '',
        plan: data.plan,
        activeLicenseKey: data.activeLicenseKey,
        licenseActivatedAt: data.licenseActivatedAt,
        licenseExpiresAt: data.licenseExpiresAt,
        language: data.language,
        currency: data.currency,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    }
    const now = new Date().toISOString();
    const safeName = fallbackName.slice(0, 80) || 'KRD Menu Studio';
    const safePhoto = sanitizeImageSource(fallbackPhoto);
    await setDoc(ref, {
      uid,
      businessName: safeName.slice(0, 100),
      displayName: safeName,
      phone: '',
      city: '',
      bio: '',
      photoUrl: safePhoto,
      plan: 'free',
      language: 'ckb',
      currency: 'IQD',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid,
      businessName: safeName.slice(0, 100),
      displayName: safeName,
      phone: '',
      city: '',
      bio: '',
      photoUrl: safePhoto,
      plan: 'free',
      language: 'ckb',
      currency: 'IQD',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProfilePreferencesCloud(
  profile: Pick<
    WorkspaceProfile,
    | 'uid'
    | 'businessName'
    | 'displayName'
    | 'phone'
    | 'city'
    | 'bio'
    | 'photoUrl'
    | 'language'
    | 'currency'
  >
) {
  const path = `users/${profile.uid}`;
  try {
    const safePhoto = sanitizeImageSource(profile.photoUrl);
    await updateDoc(doc(db, 'users', profile.uid), {
      businessName: (profile.businessName.trim() || 'KRD Menu Studio').slice(0, 100),
      displayName: (profile.displayName ?? '').trim().slice(0, 80),
      phone: (profile.phone ?? '').trim().slice(0, 40),
      city: (profile.city ?? '').trim().slice(0, 80),
      bio: (profile.bio ?? '').trim().slice(0, 240),
      photoUrl: safePhoto,
      language: profile.language,
      currency: profile.currency,
      updatedAt: serverTimestamp(),
    });
    await syncFirebaseAuthDisplayProfile(profile.displayName, safePhoto);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function downgradeToFreeCloud(uid: string) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      plan: 'free',
      activeLicenseKey: deleteField(),
      licenseActivatedAt: deleteField(),
      licenseExpiresAt: deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchActivationKeysCloud(): Promise<ActivationKeyRecord[]> {
  const path = 'activationKeys';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          code: data.code,
          plan: data.plan as PaidPlanId,
          durationDays: Number(data.durationDays) || 0,
          status: data.status,
          note: data.note ?? '',
          createdBy: data.createdBy,
          redeemedBy: data.redeemedBy,
          redeemedEmail: data.redeemedEmail,
          redeemedAt: data.redeemedAt,
          expiresAt: data.expiresAt,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        } as ActivationKeyRecord;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createActivationKeyCloud(record: ActivationKeyRecord): Promise<void> {
  const path = `activationKeys/${record.code}`;
  try {
    await setDoc(doc(db, 'activationKeys', record.code), {
      code: record.code,
      plan: record.plan,
      durationDays: Math.max(0, Math.min(3650, Math.round(record.durationDays))),
      status: 'unused',
      note: (record.note ?? '').slice(0, 140),
      createdBy: record.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeActivationKeyCloud(code: string): Promise<void> {
  const normalized = normalizeLicenseKey(code);
  const path = `activationKeys/${normalized}`;
  try {
    await updateDoc(doc(db, 'activationKeys', normalized), {
      status: 'revoked',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteActivationKeyCloud(code: string): Promise<void> {
  const normalized = normalizeLicenseKey(code);
  const path = `activationKeys/${normalized}`;
  try {
    await deleteDoc(doc(db, 'activationKeys', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CloudRedeemOutcome {
  ok: boolean;
  reason?: 'invalid_format' | 'not_found' | 'already_used' | 'revoked';
  plan?: PaidPlanId;
  code?: string;
  activatedAt?: string;
  expiresAt?: string;
}

export async function redeemActivationKeyCloud(
  rawCode: string,
  uid: string,
  email: string
): Promise<CloudRedeemOutcome> {
  const code = normalizeLicenseKey(rawCode);
  if (!isValidLicenseKeyFormat(code)) {
    return { ok: false, reason: 'invalid_format' };
  }
  const keyPath = `activationKeys/${code}`;
  try {
    const keyRef = doc(db, 'activationKeys', code);
    const snap = await getDoc(keyRef);
    if (!snap.exists()) {
      return { ok: false, reason: 'not_found' };
    }
    const data = snap.data();
    if (data.status === 'revoked') {
      return { ok: false, reason: 'revoked' };
    }
    if (data.status === 'used') {
      return { ok: false, reason: 'already_used' };
    }

    const plan = data.plan as PaidPlanId;
    const durationDays = Number(data.durationDays) || 0;
    const now = new Date();
    const activatedAt = now.toISOString();
    const expiresAt = computeExpiryIso(durationDays, now);

    const batch = writeBatch(db);
    batch.update(keyRef, {
      status: 'used',
      redeemedBy: uid,
      redeemedEmail: email.slice(0, 160),
      redeemedAt: activatedAt,
      expiresAt,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), {
      plan,
      activeLicenseKey: code,
      licenseActivatedAt: activatedAt,
      licenseExpiresAt: expiresAt,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return { ok: true, plan, code, activatedAt, expiresAt };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, keyPath);
  }
}

function hydrateDesignOptions(raw: unknown): MenuDesignOptions {
  if (raw && typeof raw === 'object') {
    return resolveDesignOptions(raw as Partial<MenuDesignOptions>);
  }
  return resolveDesignOptions(undefined);
}

export async function fetchOwnerMenusCloud(uid: string): Promise<DigitalMenu[]> {
  const path = 'menus';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    const menus: DigitalMenu[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      const [catSnap, itemSnap] = await Promise.all([
        getDocs(query(collection(db, `menus/${d.id}/categories`), limit(60))),
        getDocs(query(collection(db, `menus/${d.id}/items`), limit(300))),
      ]);
      const categories: MenuCategory[] = catSnap.docs
        .map((c) => {
          const cd = c.data();
          return {
            id: c.id,
            ownerId: cd.ownerId,
            menuId: cd.menuId,
            name: cd.name,
            description: cd.description ?? '',
            translations: sanitizeLocalizedTranslationsForCloud(cd.translations, 80, 160),
            iconKey: cd.iconKey,
            sortOrder: cd.sortOrder ?? 0,
            createdAt: toIsoString(cd.createdAt),
            updatedAt: toIsoString(cd.updatedAt),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const items: MenuItem[] = itemSnap.docs
        .map((it) => {
          const id = it.data();
          return {
            id: it.id,
            ownerId: id.ownerId,
            menuId: id.menuId,
            categoryId: id.categoryId,
            name: id.name,
            description: id.description ?? '',
            translations: sanitizeLocalizedTranslationsForCloud(id.translations, 100, 240),
            price: Number(id.price) || 0,
            imagePreset: id.imagePreset,
            imageUrl: id.imageUrl ?? '',
            available: Boolean(id.available),
            featured: Boolean(id.featured),
            sortOrder: id.sortOrder ?? 0,
            createdAt: toIsoString(id.createdAt),
            updatedAt: toIsoString(id.updatedAt),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      const primaryLang = normalizeMenuLanguage(data.language);
      menus.push({
        id: d.id,
        ownerId: data.ownerId,
        slug: data.slug,
        name: data.name,
        subtitle: data.subtitle ?? '',
        businessType: data.businessType,
        themeId: data.themeId,
        customAccent: data.customAccent,
        designOptions: hydrateDesignOptions(data.designOptions),
        currency: data.currency,
        language: primaryLang,
        enabledLanguages: resolveEnabledMenuLanguages(primaryLang, data.enabledLanguages),
        translations: sanitizeMenuTranslationsForCloud(data.translations),
        status: data.status,
        coverPreset: data.coverPreset,
        address: data.address ?? '',
        phone: data.phone ?? '',
        views: Number(data.views) || 0,
        itemCount: items.length,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        categories,
        items,
      });
    }
    return menus;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedMenuBySlug(slug: string): Promise<DigitalMenu | null> {
  const path = 'menus';
  try {
    const q = query(
      collection(db, path),
      where('slug', '==', slug),
      where('status', '==', 'published'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    const [catSnap, itemSnap] = await Promise.all([
      getDocs(query(collection(db, `menus/${d.id}/categories`), limit(60))),
      getDocs(query(collection(db, `menus/${d.id}/items`), limit(300))),
    ]);
    const categories: MenuCategory[] = catSnap.docs
      .map((c) => {
        const cd = c.data();
        return {
          id: c.id,
          ownerId: cd.ownerId,
          menuId: cd.menuId,
          name: cd.name,
          description: cd.description ?? '',
          translations: sanitizeLocalizedTranslationsForCloud(cd.translations, 80, 160),
          iconKey: cd.iconKey,
          sortOrder: cd.sortOrder ?? 0,
          createdAt: toIsoString(cd.createdAt),
          updatedAt: toIsoString(cd.updatedAt),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const items: MenuItem[] = itemSnap.docs
      .map((it) => {
        const id = it.data();
        return {
          id: it.id,
          ownerId: id.ownerId,
          menuId: id.menuId,
          categoryId: id.categoryId,
          name: id.name,
          description: id.description ?? '',
          translations: sanitizeLocalizedTranslationsForCloud(id.translations, 100, 240),
          price: Number(id.price) || 0,
          imagePreset: id.imagePreset,
          imageUrl: id.imageUrl ?? '',
          available: Boolean(id.available),
          featured: Boolean(id.featured),
          sortOrder: id.sortOrder ?? 0,
          createdAt: toIsoString(id.createdAt),
          updatedAt: toIsoString(id.updatedAt),
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const primaryLang = normalizeMenuLanguage(data.language);
    return {
      id: d.id,
      ownerId: data.ownerId,
      slug: data.slug,
      name: data.name,
      subtitle: data.subtitle ?? '',
      businessType: data.businessType,
      themeId: data.themeId,
      customAccent: data.customAccent,
      designOptions: hydrateDesignOptions(data.designOptions),
      currency: data.currency,
      language: primaryLang,
      enabledLanguages: resolveEnabledMenuLanguages(primaryLang, data.enabledLanguages),
      translations: sanitizeMenuTranslationsForCloud(data.translations),
      status: data.status,
      coverPreset: data.coverPreset,
      address: data.address ?? '',
      phone: data.phone ?? '',
      views: Number(data.views) || 0,
      itemCount: items.length,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
      categories,
      items,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createFullMenuCloud(menu: DigitalMenu): Promise<void> {
  const path = `menus/${menu.id}`;
  try {
    const batch = writeBatch(db);
    const primaryLang = normalizeMenuLanguage(menu.language);
    const enabledLangs = resolveEnabledMenuLanguages(primaryLang, menu.enabledLanguages);
    const payload: Record<string, unknown> = {
      ownerId: menu.ownerId,
      slug: menu.slug.slice(0, 80),
      name: menu.name.slice(0, 100),
      subtitle: (menu.subtitle ?? '').slice(0, 180),
      businessType: menu.businessType,
      themeId: menu.themeId,
      designOptions: sanitizeDesignOptionsForCloud(menu.designOptions),
      currency: menu.currency,
      language: primaryLang,
      enabledLanguages: enabledLangs,
      translations: sanitizeMenuTranslationsForCloud(menu.translations),
      status: menu.status,
      coverPreset: menu.coverPreset,
      address: (menu.address ?? '').slice(0, 160),
      phone: (menu.phone ?? '').slice(0, 40),
      views: Math.max(0, Math.round(menu.views)),
      itemCount: menu.items.length,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (menu.customAccent && /^#[0-9a-fA-F]{6}$/.test(menu.customAccent)) {
      payload.customAccent = menu.customAccent;
    }
    batch.set(doc(db, 'menus', menu.id), payload);
    for (const cat of menu.categories) {
      batch.set(doc(db, `menus/${menu.id}/categories`, cat.id), {
        ownerId: menu.ownerId,
        menuId: menu.id,
        name: cat.name.slice(0, 80),
        description: (cat.description ?? '').slice(0, 160),
        translations: sanitizeLocalizedTranslationsForCloud(cat.translations, 80, 160),
        iconKey: cat.iconKey,
        sortOrder: Math.max(0, Math.round(cat.sortOrder)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of menu.items) {
      batch.set(doc(db, `menus/${menu.id}/items`, item.id), {
        ownerId: menu.ownerId,
        menuId: menu.id,
        categoryId: item.categoryId,
        name: item.name.slice(0, 100),
        description: (item.description ?? '').slice(0, 240),
        translations: sanitizeLocalizedTranslationsForCloud(item.translations, 100, 240),
        price: Math.max(0, Number(item.price) || 0),
        imagePreset: item.imagePreset,
        imageUrl: sanitizeImageSource(item.imageUrl),
        available: Boolean(item.available),
        featured: Boolean(item.featured),
        sortOrder: Math.max(0, Math.round(item.sortOrder)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateMenuMetaCloud(menu: DigitalMenu): Promise<void> {
  const path = `menus/${menu.id}`;
  try {
    const primaryLang = normalizeMenuLanguage(menu.language);
    const enabledLangs = resolveEnabledMenuLanguages(primaryLang, menu.enabledLanguages);
    const payload: Record<string, unknown> = {
      slug: menu.slug.slice(0, 80),
      name: menu.name.slice(0, 100),
      subtitle: (menu.subtitle ?? '').slice(0, 180),
      businessType: menu.businessType,
      themeId: menu.themeId,
      designOptions: sanitizeDesignOptionsForCloud(menu.designOptions),
      currency: menu.currency,
      language: primaryLang,
      enabledLanguages: enabledLangs,
      translations: sanitizeMenuTranslationsForCloud(menu.translations),
      status: menu.status,
      coverPreset: menu.coverPreset,
      address: (menu.address ?? '').slice(0, 160),
      phone: (menu.phone ?? '').slice(0, 40),
      itemCount: menu.items.length,
      updatedAt: serverTimestamp(),
    };
    if (menu.customAccent && /^#[0-9a-fA-F]{6}$/.test(menu.customAccent)) {
      payload.customAccent = menu.customAccent;
    } else {
      payload.customAccent = deleteField();
    }
    await updateDoc(doc(db, 'menus', menu.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMenuCloud(menu: DigitalMenu): Promise<void> {
  const path = `menus/${menu.id}`;
  try {
    const batch = writeBatch(db);
    for (const cat of menu.categories) {
      batch.delete(doc(db, `menus/${menu.id}/categories`, cat.id));
    }
    for (const item of menu.items) {
      batch.delete(doc(db, `menus/${menu.id}/items`, item.id));
    }
    batch.delete(doc(db, 'menus', menu.id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCategoryCloud(cat: MenuCategory, isNew: boolean): Promise<void> {
  const path = `menus/${cat.menuId}/categories/${cat.id}`;
  try {
    const cleanTranslations = sanitizeLocalizedTranslationsForCloud(cat.translations, 80, 160);
    if (isNew) {
      await setDoc(doc(db, `menus/${cat.menuId}/categories`, cat.id), {
        ownerId: cat.ownerId,
        menuId: cat.menuId,
        name: cat.name.slice(0, 80),
        description: (cat.description ?? '').slice(0, 160),
        translations: cleanTranslations,
        iconKey: cat.iconKey,
        sortOrder: Math.max(0, Math.round(cat.sortOrder)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, `menus/${cat.menuId}/categories`, cat.id), {
        name: cat.name.slice(0, 80),
        description: (cat.description ?? '').slice(0, 160),
        translations: cleanTranslations,
        iconKey: cat.iconKey,
        sortOrder: Math.max(0, Math.round(cat.sortOrder)),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategoryCloud(menuId: string, catId: string): Promise<void> {
  const path = `menus/${menuId}/categories/${catId}`;
  try {
    await deleteDoc(doc(db, `menus/${menuId}/categories`, catId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertItemCloud(item: MenuItem, isNew: boolean, newItemCount?: number): Promise<void> {
  const path = `menus/${item.menuId}/items/${item.id}`;
  try {
    const safeUrl = sanitizeImageSource(item.imageUrl);
    const cleanTranslations = sanitizeLocalizedTranslationsForCloud(item.translations, 100, 240);
    if (isNew) {
      const batch = writeBatch(db);
      batch.set(doc(db, `menus/${item.menuId}/items`, item.id), {
        ownerId: item.ownerId,
        menuId: item.menuId,
        categoryId: item.categoryId,
        name: item.name.slice(0, 100),
        description: (item.description ?? '').slice(0, 240),
        translations: cleanTranslations,
        price: Math.max(0, Number(item.price) || 0),
        imagePreset: item.imagePreset,
        imageUrl: safeUrl,
        available: Boolean(item.available),
        featured: Boolean(item.featured),
        sortOrder: Math.max(0, Math.round(item.sortOrder)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (typeof newItemCount === 'number') {
        batch.update(doc(db, 'menus', item.menuId), {
          itemCount: newItemCount,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } else {
      await updateDoc(doc(db, `menus/${item.menuId}/items`, item.id), {
        categoryId: item.categoryId,
        name: item.name.slice(0, 100),
        description: (item.description ?? '').slice(0, 240),
        translations: cleanTranslations,
        price: Math.max(0, Number(item.price) || 0),
        imagePreset: item.imagePreset,
        imageUrl: safeUrl,
        available: Boolean(item.available),
        featured: Boolean(item.featured),
        sortOrder: Math.max(0, Math.round(item.sortOrder)),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteItemCloud(menuId: string, itemId: string, newItemCount: number): Promise<void> {
  const path = `menus/${menuId}/items/${itemId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, `menus/${menuId}/items`, itemId));
    batch.update(doc(db, 'menus', menuId), {
      itemCount: Math.max(0, newItemCount),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordMenuVisitCloud(menuId: string): Promise<boolean> {
  if (!menuId || !/^[a-zA-Z0-9_-]{1,128}$/.test(menuId)) return false;
  const now = new Date();
  const dateKey = formatDateKey(now);

  // Guard rapid refreshes on the same menu within 45 seconds so analytics stay clean
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const throttleKey = `krd-visit-ts-${menuId}`;
      const lastRaw = window.sessionStorage.getItem(throttleKey);
      const lastTs = lastRaw ? Number(lastRaw) : 0;
      if (Number.isFinite(lastTs) && Date.now() - lastTs < 45_000) {
        return false;
      }
      window.sessionStorage.setItem(throttleKey, String(Date.now()));
    }
  } catch {
    // ignore storage restrictions in private browsing
  }

  const visitorId = getOrCreateVisitorId();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const vw = typeof window !== 'undefined' ? window.innerWidth : undefined;
  const device: VisitorDevice = detectVisitorDevice(ua, vw);
  const randSuffix = Math.random().toString(36).slice(2, 8);
  const visitId = `vis_${Date.now().toString(36)}_${randSuffix}`;

  try {
    await setDoc(doc(db, `menus/${menuId}/visits`, visitId), {
      menuId,
      dateKey,
      device,
      visitorId,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    // Never break the customer menu page if analytics write is offline or blocked
    return false;
  }
}

export async function fetchOwnerMenuVisitsCloud(menuIds: string[]): Promise<MenuVisitEvent[]> {
  if (menuIds.length === 0) return [];
  const results = await Promise.all(
    menuIds.map(async (menuId) => {
      try {
        const snap = await getDocs(query(collection(db, `menus/${menuId}/visits`), limit(500)));
        return snap.docs.map((d) => {
          const data = d.data();
          const device: VisitorDevice =
            data.device === 'tablet' || data.device === 'desktop' ? data.device : 'mobile';
          return {
            id: d.id,
            menuId,
            dateKey:
              typeof data.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.dateKey)
                ? data.dateKey
                : formatDateKey(new Date(toIsoString(data.createdAt))),
            device,
            visitorId: typeof data.visitorId === 'string' ? data.visitorId : d.id,
            createdAt: toIsoString(data.createdAt),
          } satisfies MenuVisitEvent;
        });
      } catch {
        return [] as MenuVisitEvent[];
      }
    })
  );
  return results.flat();
}

