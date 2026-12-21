import type { CurrencyCode, DigitalMenu, MenuLanguage, MenuThemeId, PlanId } from '../types';
import { ALL_MENU_LANGUAGE_CODES } from './menuLanguages';

export interface PlanDefinition {
  id: PlanId;
  priceMonthlyUsd: number;
  priceMonthlyIqd: number;
  maxMenus: number;
  maxCategoriesPerMenu: number;
  maxItemsPerMenu: number;
  allowedThemes: MenuThemeId[];
  allowedMenuLanguages: MenuLanguage[];
  customBranding: boolean;
  qrDownloadSvg: boolean;
  aiArchitectAccess: boolean;
  removeWatermark: boolean;
}

export const PLAN_DEFINITIONS: Record<PlanId, PlanDefinition> = {
  free: {
    id: 'free',
    priceMonthlyUsd: 0,
    priceMonthlyIqd: 0,
    maxMenus: 1,
    maxCategoriesPerMenu: 3,
    maxItemsPerMenu: 12,
    allowedThemes: ['classic_luxury', 'espresso_gold', 'modern_clean'],
    allowedMenuLanguages: ['ckb'],
    customBranding: false,
    qrDownloadSvg: false,
    aiArchitectAccess: true,
    removeWatermark: false,
  },
  pro: {
    id: 'pro',
    priceMonthlyUsd: 12,
    priceMonthlyIqd: 18000,
    maxMenus: 5,
    maxCategoriesPerMenu: 12,
    maxItemsPerMenu: 80,
    allowedThemes: [
      'classic_luxury',
      'espresso_gold',
      'modern_clean',
      'dark_elegant',
      'emerald_bistro',
      'coffee_vintage',
    ],
    allowedMenuLanguages: ['ckb', 'ar', 'en'],
    customBranding: true,
    qrDownloadSvg: true,
    aiArchitectAccess: true,
    removeWatermark: true,
  },
  business: {
    id: 'business',
    priceMonthlyUsd: 29,
    priceMonthlyIqd: 43000,
    maxMenus: 25,
    maxCategoriesPerMenu: 40,
    maxItemsPerMenu: 300,
    allowedThemes: [
      'classic_luxury',
      'espresso_gold',
      'modern_clean',
      'dark_elegant',
      'emerald_bistro',
      'coffee_vintage',
      'patisserie_gold',
      'saffron_marble',
    ],
    allowedMenuLanguages: [...ALL_MENU_LANGUAGE_CODES],
    customBranding: true,
    qrDownloadSvg: true,
    aiArchitectAccess: true,
    removeWatermark: true,
  },
};

export function getPlanLimits(planId: PlanId): PlanDefinition {
  return PLAN_DEFINITIONS[planId] ?? PLAN_DEFINITIONS.free;
}

export function canCreateMenu(planId: PlanId, currentMenuCount: number): boolean {
  return currentMenuCount < getPlanLimits(planId).maxMenus;
}

export function canAddCategory(planId: PlanId, currentCategoryCount: number): boolean {
  return currentCategoryCount < getPlanLimits(planId).maxCategoriesPerMenu;
}

export function canAddItem(planId: PlanId, currentItemCount: number): boolean {
  return currentItemCount < getPlanLimits(planId).maxItemsPerMenu;
}

export function isThemeUnlocked(planId: PlanId, themeId: MenuThemeId): boolean {
  return getPlanLimits(planId).allowedThemes.includes(themeId);
}

export function isMenuLanguageUnlocked(planId: PlanId, lang: MenuLanguage): boolean {
  return getPlanLimits(planId).allowedMenuLanguages.includes(lang);
}

export function getUsagePercent(used: number, limit: number): number {
  if (limit <= 0) return 100;
  return Math.min(100, Math.round((used / limit) * 100));
}

export function slugifyMenuName(input: string, fallback = 'menu'): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 60);
  }
  const suffix = Math.abs(hashString(input || fallback)).toString(36).slice(0, 5);
  return `${fallback}-${suffix}`.slice(0, 60);
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return hash;
}

export function formatPrice(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (currency === 'USD') {
    return `$${safe.toLocaleString('en-US', { minimumFractionDigits: safe % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
  }
  return `${Math.round(safe).toLocaleString('en-US')} IQD`;
}

export interface StudioKpis {
  activeMenus: number;
  publishedMenus: number;
  totalProducts: number;
  totalViews: number;
  uniqueVisitors: number;
}

export function computeStudioKpis(menus: DigitalMenu[]): StudioKpis {
  const activeMenus = menus.length;
  const publishedMenus = menus.filter((m) => m.status === 'published').length;
  const totalProducts = menus.reduce((acc, menu) => acc + menu.items.length, 0);
  const totalViews = menus.reduce((acc, menu) => acc + (menu.views || 0), 0);
  const uniqueVisitors = Math.round(totalViews * 0.28);
  return {
    activeMenus,
    publishedMenus,
    totalProducts,
    totalViews,
    uniqueVisitors,
  };
}

export function sanitizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed.slice(0, 500);
  }
  return '';
}

export function filterMenus(
  menus: DigitalMenu[],
  queryText: string,
  businessFilter: 'all' | DigitalMenu['businessType']
): DigitalMenu[] {
  const q = queryText.trim().toLowerCase();
  return menus.filter((menu) => {
    if (businessFilter !== 'all' && menu.businessType !== businessFilter) {
      return false;
    }
    if (!q) return true;
    if (menu.name.toLowerCase().includes(q)) return true;
    if (menu.slug.toLowerCase().includes(q)) return true;
    if (menu.subtitle?.toLowerCase().includes(q)) return true;
    if (menu.categories.some((c) => c.name.toLowerCase().includes(q))) return true;
    if (menu.items.some((i) => i.name.toLowerCase().includes(q))) return true;
    return false;
  });
}
