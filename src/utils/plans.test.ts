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
  isThemeUnlocked,
  sanitizeHttpsUrl,
  slugifyMenuName,
} from './plans';
import { SEED_MENUS } from './seedData';

test('Free plan enforces menu, category, item, and theme limits', () => {
  assert.equal(canCreateMenu('free', 0), true);
  assert.equal(canCreateMenu('free', 1), false);
  assert.equal(canAddCategory('free', 2), true);
  assert.equal(canAddCategory('free', 3), false);
  assert.equal(canAddItem('free', 11), true);
  assert.equal(canAddItem('free', 12), false);
  assert.equal(isThemeUnlocked('free', 'classic_luxury'), true);
  assert.equal(isThemeUnlocked('free', 'modern_clean'), true);
  assert.equal(isThemeUnlocked('free', 'dark_elegant'), false);
  assert.equal(isThemeUnlocked('pro', 'dark_elegant'), true);
  assert.equal(isThemeUnlocked('business', 'patisserie_gold'), true);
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
