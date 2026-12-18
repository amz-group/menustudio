import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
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
  PaidPlanId,
  WorkspaceProfile,
} from '../types';
import { resolveDesignOptions, sanitizeDesignOptionsForCloud } from '../utils/designOptions';
import { computeExpiryIso, isValidLicenseKeyFormat, normalizeLicenseKey } from '../utils/licenses';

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
  fallbackName: string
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
    await setDoc(ref, {
      uid,
      businessName: fallbackName.slice(0, 100) || 'KRD Menu Studio',
      plan: 'free',
      language: 'ckb',
      currency: 'IQD',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      uid,
      businessName: fallbackName.slice(0, 100) || 'KRD Menu Studio',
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
  profile: Pick<WorkspaceProfile, 'uid' | 'businessName' | 'language' | 'currency'>
) {
  const path = `users/${profile.uid}`;
  try {
    await updateDoc(doc(db, 'users', profile.uid), {
      businessName: profile.businessName.slice(0, 100),
      language: profile.language,
      currency: profile.currency,
      updatedAt: serverTimestamp(),
    });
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
        language: data.language,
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
      language: data.language,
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
    const payload: Record<string, unknown> = {
      ownerId: menu.ownerId,
      slug: menu.slug.slice(0, 80),
      name: menu.name.slice(0, 100),
      subtitle: (menu.subtitle ?? '').slice(0, 180),
      businessType: menu.businessType,
      themeId: menu.themeId,
      designOptions: sanitizeDesignOptionsForCloud(menu.designOptions),
      currency: menu.currency,
      language: menu.language,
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
        price: Math.max(0, Number(item.price) || 0),
        imagePreset: item.imagePreset,
        imageUrl: item.imageUrl && /^https:\/\/.*/.test(item.imageUrl) ? item.imageUrl.slice(0, 500) : '',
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
    const payload: Record<string, unknown> = {
      slug: menu.slug.slice(0, 80),
      name: menu.name.slice(0, 100),
      subtitle: (menu.subtitle ?? '').slice(0, 180),
      businessType: menu.businessType,
      themeId: menu.themeId,
      designOptions: sanitizeDesignOptionsForCloud(menu.designOptions),
      currency: menu.currency,
      language: menu.language,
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
    if (isNew) {
      await setDoc(doc(db, `menus/${cat.menuId}/categories`, cat.id), {
        ownerId: cat.ownerId,
        menuId: cat.menuId,
        name: cat.name.slice(0, 80),
        description: (cat.description ?? '').slice(0, 160),
        iconKey: cat.iconKey,
        sortOrder: Math.max(0, Math.round(cat.sortOrder)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, `menus/${cat.menuId}/categories`, cat.id), {
        name: cat.name.slice(0, 80),
        description: (cat.description ?? '').slice(0, 160),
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
    const safeUrl =
      item.imageUrl && /^https:\/\/.*/.test(item.imageUrl) ? item.imageUrl.slice(0, 500) : '';
    if (isNew) {
      const batch = writeBatch(db);
      batch.set(doc(db, `menus/${item.menuId}/items`, item.id), {
        ownerId: item.ownerId,
        menuId: item.menuId,
        categoryId: item.categoryId,
        name: item.name.slice(0, 100),
        description: (item.description ?? '').slice(0, 240),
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
