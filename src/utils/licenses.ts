import type { ActivationKeyRecord, PaidPlanId } from '../types';

const KEY_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const KEY_PATTERN = /^KRD-(PRO|BIZ)-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export const STUDIO_ADMIN_EMAIL = 'muhammadbarzan889@gmail.com';
export const STUDIO_ADMIN_EMAILS = [
  'muhammadbarzan889@gmail.com',
  'anasmuhsin1998@gmail.com',
] as const;

export function isStudioAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return STUDIO_ADMIN_EMAILS.some((allowed) => allowed.toLowerCase() === normalized);
}

export function normalizeLicenseKey(raw: string): string {
  const stripped = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').trim();
  if (stripped.includes('-')) {
    return stripped.slice(0, 17);
  }
  // Auto-hyphenate if pasted raw without dashes (14 chars: KRDPROXXXXYYYY)
  if (stripped.length === 14 && stripped.startsWith('KRD')) {
    return `${stripped.slice(0, 3)}-${stripped.slice(3, 6)}-${stripped.slice(6, 10)}-${stripped.slice(10, 14)}`;
  }
  return stripped.slice(0, 17);
}

export function isValidLicenseKeyFormat(key: string): boolean {
  return KEY_PATTERN.test(normalizeLicenseKey(key));
}

export function parsePlanFromKey(key: string): PaidPlanId | null {
  const normalized = normalizeLicenseKey(key);
  const match = KEY_PATTERN.exec(normalized);
  if (!match) return null;
  return match[1] === 'BIZ' ? 'business' : 'pro';
}

export function maskLicenseKey(key: string): string {
  const normalized = normalizeLicenseKey(key);
  if (!isValidLicenseKeyFormat(normalized)) return normalized;
  const parts = normalized.split('-');
  return `${parts[0]}-${parts[1]}-••••-${parts[3]}`;
}

export function generateActivationKeyCode(
  plan: PaidPlanId,
  randomByteProvider?: (length: number) => Uint8Array
): string {
  const prefix = plan === 'business' ? 'BIZ' : 'PRO';
  const bytes = new Uint8Array(8);
  if (randomByteProvider) {
    bytes.set(randomByteProvider(8).slice(0, 8));
  } else if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 8; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let seg1 = '';
  let seg2 = '';
  for (let i = 0; i < 4; i += 1) {
    seg1 += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
    seg2 += KEY_ALPHABET[bytes[i + 4] % KEY_ALPHABET.length];
  }
  return `KRD-${prefix}-${seg1}-${seg2}`;
}

export function computeExpiryIso(durationDays: number, fromDate = new Date()): string {
  if (!Number.isFinite(durationDays) || durationDays <= 0) {
    return 'lifetime';
  }
  const target = new Date(fromDate.getTime() + Math.round(durationDays) * 86400000);
  return target.toISOString();
}

export type RedeemFailureReason =
  | 'invalid_format'
  | 'not_found'
  | 'already_used'
  | 'revoked';

export interface LocalRedeemResult {
  ok: boolean;
  reason?: RedeemFailureReason;
  record?: ActivationKeyRecord;
  updatedKeys: ActivationKeyRecord[];
}

export function redeemActivationKeyLocal(
  keys: ActivationKeyRecord[],
  rawInput: string,
  userId: string,
  userEmail = 'local-preview',
  now = new Date()
): LocalRedeemResult {
  const normalized = normalizeLicenseKey(rawInput);
  if (!isValidLicenseKeyFormat(normalized)) {
    return { ok: false, reason: 'invalid_format', updatedKeys: keys };
  }
  const idx = keys.findIndex((k) => k.code === normalized);
  if (idx === -1) {
    return { ok: false, reason: 'not_found', updatedKeys: keys };
  }
  const target = keys[idx];
  if (target.status === 'revoked') {
    return { ok: false, reason: 'revoked', updatedKeys: keys };
  }
  if (target.status === 'used') {
    return { ok: false, reason: 'already_used', updatedKeys: keys };
  }

  const nowIso = now.toISOString();
  const expiresAt = computeExpiryIso(target.durationDays, now);
  const redeemedRecord: ActivationKeyRecord = {
    ...target,
    status: 'used',
    redeemedBy: userId,
    redeemedEmail: userEmail,
    redeemedAt: nowIso,
    expiresAt,
    updatedAt: nowIso,
  };
  const updatedKeys = keys.map((k, i) => (i === idx ? redeemedRecord : k));
  return {
    ok: true,
    record: redeemedRecord,
    updatedKeys,
  };
}

export const INITIAL_DEMO_KEYS: ActivationKeyRecord[] = [
  {
    id: 'KRD-PRO-8M4K-9R2P',
    code: 'KRD-PRO-8M4K-9R2P',
    plan: 'pro',
    durationDays: 365,
    status: 'unused',
    note: 'کلیلی تاقیکردنەوەی پڕۆ (١ ساڵ)',
    createdBy: 'demo-admin',
    createdAt: '2026-12-16T09:00:00.000Z',
    updatedAt: '2026-12-16T09:00:00.000Z',
  },
  {
    id: 'KRD-BIZ-7Q3W-5X8N',
    code: 'KRD-BIZ-7Q3W-5X8N',
    plan: 'business',
    durationDays: 0,
    status: 'unused',
    note: 'کلیلی تاقیکردنەوەی بزنس (هەمیشەیی)',
    createdBy: 'demo-admin',
    createdAt: '2026-12-16T09:05:00.000Z',
    updatedAt: '2026-12-16T09:05:00.000Z',
  },
];
