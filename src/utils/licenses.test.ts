import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_DESIGN_OPTIONS,
  getFontFamilyCss,
  getRadiusPx,
  isHexColor,
  resolveDesignOptions,
  sanitizeDesignOptionsForCloud,
} from './designOptions';
import {
  MAX_IMAGE_DATA_URL_LENGTH,
  isValidImageSource,
  sanitizeImageSource,
} from './imageUpload';
import {
  INITIAL_DEMO_KEYS,
  computeExpiryIso,
  generateActivationKeyCode,
  isStudioAdminEmail,
  isValidLicenseKeyFormat,
  maskLicenseKey,
  normalizeLicenseKey,
  parsePlanFromKey,
  redeemActivationKeyLocal,
} from './licenses';

test('normalizeLicenseKey formats uppercase, strips junk, and auto-hyphenates raw 14-char keys', () => {
  assert.equal(normalizeLicenseKey(' krd-pro-8m4k-9r2p '), 'KRD-PRO-8M4K-9R2P');
  assert.equal(normalizeLicenseKey('krdpro8m4k9r2p'), 'KRD-PRO-8M4K-9R2P');
  assert.equal(normalizeLicenseKey('krd-biz-7q3w-5x8n'), 'KRD-BIZ-7Q3W-5X8N');
});

test('isValidLicenseKeyFormat & parsePlanFromKey validate structure and plan prefix', () => {
  assert.equal(isValidLicenseKeyFormat('KRD-PRO-8M4K-9R2P'), true);
  assert.equal(isValidLicenseKeyFormat('KRD-BIZ-7Q3W-5X8N'), true);
  assert.equal(isValidLicenseKeyFormat('KRD-FREE-1234-5678'), false);
  assert.equal(isValidLicenseKeyFormat('INVALID-KEY'), false);

  assert.equal(parsePlanFromKey('KRD-PRO-8M4K-9R2P'), 'pro');
  assert.equal(parsePlanFromKey('KRD-BIZ-7Q3W-5X8N'), 'business');
  assert.equal(parsePlanFromKey('BAD-KEY'), null);
});

test('maskLicenseKey hides middle segment while preserving plan and last 4 characters', () => {
  assert.equal(maskLicenseKey('KRD-PRO-8M4K-9R2P'), 'KRD-PRO-••••-9R2P');
  assert.equal(maskLicenseKey('KRD-BIZ-7Q3W-5X8N'), 'KRD-BIZ-••••-5X8N');
});

test('generateActivationKeyCode produces deterministic valid keys with custom byte provider', () => {
  const proKey = generateActivationKeyCode(
    'pro',
    () => new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7])
  );
  assert.equal(isValidLicenseKeyFormat(proKey), true);
  assert.equal(parsePlanFromKey(proKey), 'pro');

  const bizKey = generateActivationKeyCode(
    'business',
    () => new Uint8Array([10, 11, 12, 13, 14, 15, 16, 17])
  );
  assert.equal(isValidLicenseKeyFormat(bizKey), true);
  assert.equal(parsePlanFromKey(bizKey), 'business');
});

test('computeExpiryIso handles lifetime and positive day durations', () => {
  assert.equal(computeExpiryIso(0), 'lifetime');
  assert.equal(computeExpiryIso(-5), 'lifetime');

  const base = new Date('2026-01-01T00:00:00.000Z');
  const plus30 = computeExpiryIso(30, base);
  assert.equal(plus30, '2026-01-31T00:00:00.000Z');
});

test('redeemActivationKeyLocal handles valid redemption, double-spend, not_found, invalid_format, and revoked', () => {
  const fixedNow = new Date('2026-12-18T10:00:00.000Z');

  // Invalid format
  const invalidRes = redeemActivationKeyLocal(INITIAL_DEMO_KEYS, 'NOT-A-KEY', 'u1', 'a@b.com', fixedNow);
  assert.equal(invalidRes.ok, false);
  assert.equal(invalidRes.reason, 'invalid_format');

  // Not found
  const missingRes = redeemActivationKeyLocal(INITIAL_DEMO_KEYS, 'KRD-PRO-AAAA-BBBB', 'u1', 'a@b.com', fixedNow);
  assert.equal(missingRes.ok, false);
  assert.equal(missingRes.reason, 'not_found');

  // Successful redemption
  const okRes = redeemActivationKeyLocal(INITIAL_DEMO_KEYS, 'krdpro8m4k9r2p', 'u1', 'owner@krd.com', fixedNow);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.record?.plan, 'pro');
  assert.equal(okRes.record?.status, 'used');
  assert.equal(okRes.record?.redeemedBy, 'u1');

  // Already used rejection on second attempt
  const reuseRes = redeemActivationKeyLocal(okRes.updatedKeys, 'KRD-PRO-8M4K-9R2P', 'u2', 'other@krd.com', fixedNow);
  assert.equal(reuseRes.ok, false);
  assert.equal(reuseRes.reason, 'already_used');

  // Revoked key rejection
  const revokedList = okRes.updatedKeys.map((k) =>
    k.code === 'KRD-BIZ-7Q3W-5X8N' ? { ...k, status: 'revoked' as const } : k
  );
  const revokedRes = redeemActivationKeyLocal(revokedList, 'KRD-BIZ-7Q3W-5X8N', 'u3', 'c@krd.com', fixedNow);
  assert.equal(revokedRes.ok, false);
  assert.equal(revokedRes.reason, 'revoked');
});

test('designOptions resolver and cloud sanitizer enforce valid enums, hex colors, and HTTPS logo URLs', () => {
  const resolved = resolveDesignOptions({
    layoutStyle: 'grid',
    headerStyle: 'centered_crest',
    cardStyle: 'elevated',
    cornerRadius: 'soft',
    showImages: false,
  });
  assert.equal(resolved.layoutStyle, 'grid');
  assert.equal(resolved.headerStyle, 'centered_crest');
  assert.equal(resolved.cardStyle, 'elevated');
  assert.equal(resolved.showImages, false);
  assert.equal(resolved.priceStyle, DEFAULT_DESIGN_OPTIONS.priceStyle);

  assert.equal(isHexColor('#B0843B'), true);
  assert.equal(isHexColor('#FFF'), false);
  assert.equal(getRadiusPx('sharp').card, '4px');
  assert.equal(getRadiusPx('soft').card, '18px');
  assert.ok(getFontFamilyCss('royal', false).heading.includes('Cormorant'));

  const sanitized = sanitizeDesignOptionsForCloud({
    layoutStyle: 'editorial',
    customCanvasBg: '#121212',
    customSurfaceBg: 'not-a-color',
    logoUrl: 'javascript:alert(1)',
  });
  assert.equal(sanitized.layoutStyle, 'editorial');
  assert.equal(sanitized.customCanvasBg, '#121212');
  assert.equal(sanitized.customSurfaceBg, undefined);
  assert.equal(sanitized.logoUrl, undefined);

  const validLogo = sanitizeDesignOptionsForCloud({
    logoUrl: 'https://example.com/logo.png',
  });
  assert.equal(validLogo.logoUrl, 'https://example.com/logo.png');

  const uploadedDataLogo = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  const uploadedLogoRes = sanitizeDesignOptionsForCloud({
    logoUrl: uploadedDataLogo,
  });
  assert.equal(uploadedLogoRes.logoUrl, uploadedDataLogo);
});

test('sanitizeImageSource accepts safe uploaded image data URLs and HTTPS URLs while blocking SVG, XSS, and oversized strings', () => {
  const validWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const validHttps = 'https://cdn.krdgroup.dev/menu-photo.jpg';

  assert.equal(sanitizeImageSource(validWebp), validWebp);
  assert.equal(sanitizeImageSource(validPng), validPng);
  assert.equal(sanitizeImageSource(validHttps), validHttps);
  assert.equal(isValidImageSource(validWebp), true);
  assert.equal(isValidImageSource(''), false);

  // Blocked dangerous/invalid schemes
  assert.equal(sanitizeImageSource('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), '');
  assert.equal(sanitizeImageSource('javascript:alert(1)'), '');
  assert.equal(sanitizeImageSource('http://insecure.example.com/a.jpg'), '');
  assert.equal(sanitizeImageSource('data:text/html;base64,PGgxPkhpPC9oMT4='), '');

  // Oversized data URL exceeds 150,000 char Firestore budget
  const oversized = `data:image/jpeg;base64,${'A'.repeat(MAX_IMAGE_DATA_URL_LENGTH)}`;
  assert.equal(sanitizeImageSource(oversized), '');
  assert.equal(isValidImageSource(oversized), false);
});

test('isStudioAdminEmail authorizes both configured studio administrators case-insensitively', () => {
  assert.equal(isStudioAdminEmail('muhammadbarzan889@gmail.com'), true);
  assert.equal(isStudioAdminEmail('anasmuhsin1998@gmail.com'), true);
  assert.equal(isStudioAdminEmail('AnasMuhsin1998@Gmail.com'), true);
  assert.equal(isStudioAdminEmail('other@example.com'), false);
  assert.equal(isStudioAdminEmail(null), false);
});
