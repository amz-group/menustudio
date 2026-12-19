import type {
  AppLanguage,
  DailyMetricPoint,
  DigitalMenu,
  MenuVisitEvent,
  VisitorDevice,
} from '../types';

const VISITOR_ID_STORAGE_KEY = 'krd-menu-visitor-id';
const MONTH_SHORT_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export interface DeviceBreakdownItem {
  key: VisitorDevice;
  count: number;
  pct: number;
  color: string;
}

export interface MenuAnalyticsRow {
  menuId: string;
  name: string;
  slug: string;
  status: DigitalMenu['status'];
  businessType: DigitalMenu['businessType'];
  views: number;
  uniqueVisitors: number;
  itemsCount: number;
  categoriesCount: number;
  sharePct: number;
}

export interface AnalyticsSummary {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  activeMenus: number;
  publishedMenus: number;
  totalProducts: number;
  dailySeries: DailyMetricPoint[];
  deviceBreakdown: DeviceBreakdownItem[];
  menuBreakdown: MenuAnalyticsRow[];
  hasRecordedVisits: boolean;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDateLabel(dateKey: string, language: AppLanguage = 'en'): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const monthIdx = Math.max(0, Math.min(11, parts[1] - 1));
  const day = parts[2];
  if (language === 'ckb') {
    return `${day}/${parts[1]}`;
  }
  return `${MONTH_SHORT_EN[monthIdx]} ${day}`;
}

export function detectVisitorDevice(userAgent = '', viewportWidth?: number): VisitorDevice {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  if (typeof viewportWidth === 'number' && viewportWidth > 0) {
    if (viewportWidth < 640) return 'mobile';
    if (viewportWidth < 1024) return 'tablet';
  }
  return 'desktop';
}

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') {
    return 'visitor-server';
  }
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) {
      return existing;
    }
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
        ? Array.from(crypto.getRandomValues(new Uint8Array(8)))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    const generated = `v_${rand}`.slice(0, 48);
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

export function buildDailyAnalyticsSeries(
  visits: MenuVisitEvent[],
  days = 7,
  now = new Date(),
  language: AppLanguage = 'en'
): DailyMetricPoint[] {
  const safeDays = Math.max(1, Math.min(90, Math.round(days)));
  const buckets = new Map<string, { views: number; visitors: Set<string> }>();
  const orderedKeys: string[] = [];

  const anchor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let offset = safeDays - 1; offset >= 0; offset -= 1) {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() - offset);
    const key = formatDateKey(d);
    orderedKeys.push(key);
    buckets.set(key, { views: 0, visitors: new Set<string>() });
  }

  for (const visit of visits) {
    const key =
      visit.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(visit.dateKey)
        ? visit.dateKey
        : formatDateKey(new Date(visit.createdAt));
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.views += 1;
      bucket.visitors.add(visit.visitorId || visit.id);
    }
  }

  return orderedKeys.map((dateKey) => {
    const bucket = buckets.get(dateKey)!;
    return {
      dateKey,
      dateLabel: formatShortDateLabel(dateKey, language),
      views: bucket.views,
      visitors: bucket.visitors.size,
    };
  });
}

export function computeDeviceBreakdown(visits: MenuVisitEvent[]): DeviceBreakdownItem[] {
  const counts: Record<VisitorDevice, number> = {
    mobile: 0,
    desktop: 0,
    tablet: 0,
  };
  for (const visit of visits) {
    if (visit.device === 'mobile' || visit.device === 'tablet' || visit.device === 'desktop') {
      counts[visit.device] += 1;
    } else {
      counts.mobile += 1;
    }
  }

  const total = counts.mobile + counts.desktop + counts.tablet;
  const toPct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));

  const mobilePct = toPct(counts.mobile);
  const desktopPct = toPct(counts.desktop);
  const tabletPct = total === 0 ? 0 : Math.max(0, 100 - mobilePct - desktopPct);

  return [
    { key: 'mobile', count: counts.mobile, pct: mobilePct, color: '#8D6328' },
    { key: 'desktop', count: counts.desktop, pct: desktopPct, color: '#C59A4B' },
    { key: 'tablet', count: counts.tablet, pct: tabletPct, color: '#DFC592' },
  ];
}

export function computeAnalyticsSummary(
  menus: DigitalMenu[],
  visits: MenuVisitEvent[],
  days = 7,
  now = new Date(),
  language: AppLanguage = 'en'
): AnalyticsSummary {
  const menuIds = new Set(menus.map((m) => m.id));
  const relevantVisits = visits.filter((v) => menuIds.has(v.menuId));

  const visitsByMenu = new Map<string, MenuVisitEvent[]>();
  for (const v of relevantVisits) {
    const arr = visitsByMenu.get(v.menuId) ?? [];
    arr.push(v);
    visitsByMenu.set(v.menuId, arr);
  }

  const todayKey = formatDateKey(now);
  let todayViews = 0;
  const globalVisitors = new Set<string>();
  for (const v of relevantVisits) {
    if (v.dateKey === todayKey) todayViews += 1;
    globalVisitors.add(v.visitorId || v.id);
  }

  // Combine real recorded visits with any legacy menu.views counter (taking the max per menu so nothing double-counts or drops)
  const rawRows = menus.map((menu) => {
    const menuVisits = visitsByMenu.get(menu.id) ?? [];
    const distinctMenuVisitors = new Set(menuVisits.map((v) => v.visitorId || v.id)).size;
    const views = Math.max(menuVisits.length, menu.views || 0);
    const uniqueVisitors =
      distinctMenuVisitors > 0 ? distinctMenuVisitors : Math.round(views * 0.5);
    return {
      menuId: menu.id,
      name: menu.name,
      slug: menu.slug,
      status: menu.status,
      businessType: menu.businessType,
      views,
      uniqueVisitors,
      itemsCount: menu.items.length,
      categoriesCount: menu.categories.length,
    };
  });

  const totalViews = rawRows.reduce((acc, r) => acc + r.views, 0);
  const uniqueVisitors =
    globalVisitors.size > 0
      ? globalVisitors.size
      : rawRows.reduce((acc, r) => acc + r.uniqueVisitors, 0);

  const menuBreakdown: MenuAnalyticsRow[] = rawRows
    .map((r) => ({
      ...r,
      sharePct: totalViews > 0 ? Math.round((r.views / totalViews) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views || b.itemsCount - a.itemsCount);

  return {
    totalViews,
    uniqueVisitors,
    todayViews,
    activeMenus: menus.length,
    publishedMenus: menus.filter((m) => m.status === 'published').length,
    totalProducts: menus.reduce((acc, m) => acc + m.items.length, 0),
    dailySeries: buildDailyAnalyticsSeries(relevantVisits, days, now, language),
    deviceBreakdown: computeDeviceBreakdown(relevantVisits),
    menuBreakdown,
    hasRecordedVisits: relevantVisits.length > 0,
  };
}
