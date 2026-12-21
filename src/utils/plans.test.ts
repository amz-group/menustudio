import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAddCategory,
  canAddItem,
  canCreateMenu,
  computeStudioKpis,
  filterMenus,
  formatPrice,
  getUsagePercent,
  isMenuLanguageUnlocked,
  isThemeUnlocked,
  sanitizeHttpsUrl,
  slugifyMenuName,
} from './plans';
import {
  ALL_MENU_LANGUAGE_CODES,
  getMenuLanguageConfig,
  isMenuLanguageRtl,
  normalizeMenuLanguage,
  resolveCategoryText,
  resolveEnabledMenuLanguages,
  resolveItemText,
  resolveMenuText,
  sanitizeLocalizedTranslationsForCloud,
  sanitizeMenuTranslationsForCloud,
  toggleEnabledMenuLanguage,
} from './menuLanguages';
import { SEED_MENUS } from './seedData';

test('Free plan enforces menu, category, item, and theme limits', () => {
  assert.equal(canCreateMenu('free', 0), true);
  assert.equal(canCreateMenu('free', 1), false);
  assert.equal(canAddCategory('free', 2), true);
  assert.equal(canAddCategory('free', 3), false);
  assert.equal(canAddItem('free', 11), true);
  assert.equal(canAddItem('free', 12), false);
  assert.equal(isThemeUnlocked('free', 'classic_luxury'), true);
  assert.equal(isThemeUnlocked('free', 'espresso_gold'), true);
  assert.equal(isThemeUnlocked('free', 'modern_clean'), true);
  assert.equal(isThemeUnlocked('free', 'dark_elegant'), false);
  assert.equal(isThemeUnlocked('free', 'emerald_bistro'), false);
  assert.equal(isThemeUnlocked('pro', 'dark_elegant'), true);
  assert.equal(isThemeUnlocked('pro', 'emerald_bistro'), true);
  assert.equal(isThemeUnlocked('pro', 'saffron_marble'), false);
  assert.equal(isThemeUnlocked('business', 'patisserie_gold'), true);
  assert.equal(isThemeUnlocked('business', 'saffron_marble'), true);
});

test('Menu languages are gated properly across Free, Pro, and Business plans', () => {
  // Free: Sorani Kurdish only
  assert.equal(isMenuLanguageUnlocked('free', 'ckb'), true);
  assert.equal(isMenuLanguageUnlocked('free', 'ar'), false);
  assert.equal(isMenuLanguageUnlocked('free', 'en'), false);
  assert.equal(isMenuLanguageUnlocked('free', 'tr'), false);

  // Pro: unlocks Arabic and English alongside Sorani Kurdish
  assert.equal(isMenuLanguageUnlocked('pro', 'ckb'), true);
  assert.equal(isMenuLanguageUnlocked('pro', 'ar'), true);
  assert.equal(isMenuLanguageUnlocked('pro', 'en'), true);
  assert.equal(isMenuLanguageUnlocked('pro', 'tr'), false);
  assert.equal(isMenuLanguageUnlocked('pro', 'fa'), false);
  assert.equal(isMenuLanguageUnlocked('pro', 'kmr'), false);
  assert.equal(isMenuLanguageUnlocked('pro', 'fr'), false);
  assert.equal(isMenuLanguageUnlocked('pro', 'de'), false);

  // Business: unlocks all additional languages
  for (const lang of ALL_MENU_LANGUAGE_CODES) {
    assert.equal(isMenuLanguageUnlocked('business', lang), true);
  }

  // Directionality and safe fallback
  assert.equal(isMenuLanguageRtl('ckb'), true);
  assert.equal(isMenuLanguageRtl('ar'), true);
  assert.equal(isMenuLanguageRtl('fa'), true);
  assert.equal(isMenuLanguageRtl('en'), false);
  assert.equal(isMenuLanguageRtl('tr'), false);
  assert.equal(isMenuLanguageRtl('kmr'), false);
  assert.equal(normalizeMenuLanguage('invalid'), 'ckb');
  assert.equal(getMenuLanguageConfig('ar').labels.all, 'الكل');
});

test('Multi-language menu options toggle safely and resolve translations with fallbacks', () => {
  assert.deepEqual(resolveEnabledMenuLanguages('ckb', undefined), ['ckb']);
  assert.deepEqual(resolveEnabledMenuLanguages('ckb', ['ckb', 'ar', 'en', 'invalid', 'ar']), [
    'ckb',
    'ar',
    'en',
  ]);

  const toggledOn = toggleEnabledMenuLanguage('ckb', ['ckb'], 'ar');
  assert.deepEqual(toggledOn, { primary: 'ckb', enabled: ['ckb', 'ar'] });

  const toggledPrimaryOff = toggleEnabledMenuLanguage('ckb', ['ckb', 'ar'], 'ckb');
  assert.deepEqual(toggledPrimaryOff, { primary: 'ar', enabled: ['ar'] });

  // Cannot disable the last remaining language
  const cannotDisableLast = toggleEnabledMenuLanguage('ar', ['ar'], 'ar');
  assert.deepEqual(cannotDisableLast, { primary: 'ar', enabled: ['ar'] });

  const resolvedMenuAr = resolveMenuText(
    {
      language: 'ckb',
      name: 'چێشتخانەی قەڵا',
      subtitle: 'خواردنی ڕەسەن',
      address: 'هەولێر',
      translations: {
        ar: { name: 'مطعم القلعة', subtitle: 'أطباق أصيلة' },
      },
    },
    'ar'
  );
  assert.equal(resolvedMenuAr.name, 'مطعم القلعة');
  assert.equal(resolvedMenuAr.subtitle, 'أطباق أصيلة');
  assert.equal(resolvedMenuAr.address, 'هەولێر');

  const resolvedCatEn = resolveCategoryText(
    { name: 'کەباب', translations: { en: { name: 'Grills & Kebabs' } } },
    'en',
    'ckb'
  );
  assert.equal(resolvedCatEn.name, 'Grills & Kebabs');

  const resolvedItemFallback = resolveItemText(
    { name: 'ستەیکی شاهانە', description: 'گۆشتی تازە', translations: {} },
    'en',
    'ckb'
  );
  assert.equal(resolvedItemFallback.name, 'ستەیکی شاهانە');
  assert.equal(resolvedItemFallback.description, 'گۆشتی تازە');

  const sanitizedMenuTr = sanitizeMenuTranslationsForCloud({
    en: { name: '  Citadel Grill  ' },
    invalid_code: { name: 'Should drop' },
  });
  assert.deepEqual(sanitizedMenuTr, { en: { name: 'Citadel Grill' } });

  const sanitizedItemTr = sanitizeLocalizedTranslationsForCloud(
    { ar: { name: 'ستيك ملكي', description: 'لحم طازج' }, fr: { name: '  ' } },
    100,
    240
  );
  assert.deepEqual(sanitizedItemTr, { ar: { name: 'ستيك ملكي', description: 'لحم طازج' } });
});

test('Price formatting supports IQD and USD', () => {
  assert.equal(formatPrice(18000, 'IQD'), '18,000 IQD');
  assert.equal(formatPrice(12.5, 'USD'), '$12.50');
  assert.equal(formatPrice(15, 'USD'), '$15');
  assert.equal(formatPrice(-50, 'IQD'), '0 IQD');
});

test('Slugify produces safe URL slugs for both English and Kurdish names', () => {
  assert.equal(slugifyMenuName('Citadel Royal Grill!'), 'citadel-royal-grill');
  const kuSlug = slugifyMenuName('چێشتخانەی قەڵا', 'restaurant');
  assert.match(kuSlug, /^[a-z0-9-]+$/);
  assert.ok(kuSlug.startsWith('restaurant-'));
});

test('Usage percentage clamps safely at 100', () => {
  assert.equal(getUsagePercent(1, 2), 50);
  assert.equal(getUsagePercent(5, 1), 100);
  assert.equal(getUsagePercent(0, 0), 100);
});

test('sanitizeHttpsUrl blocks non-https schemes', () => {
  assert.equal(sanitizeHttpsUrl('https://example.com/dish.jpg'), 'https://example.com/dish.jpg');
  assert.equal(sanitizeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com/img.png'), '');
});

test('computeStudioKpis and filterMenus calculate accurately', () => {
  const kpis = computeStudioKpis(SEED_MENUS);
  assert.equal(kpis.activeMenus, 1);
  assert.equal(kpis.totalProducts, 8);
  assert.equal(kpis.totalViews, 856);
  assert.equal(filterMenus(SEED_MENUS, 'ستەیک', 'all').length, 1);
  assert.equal(filterMenus(SEED_MENUS, '', 'cafe').length, 0);
});
