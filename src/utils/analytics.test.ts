import test from 'node:test';
import assert from 'node:assert/strict';
import type { DigitalMenu, MenuVisitEvent } from '../types';
import {
  buildDailyAnalyticsSeries,
  computeAnalyticsSummary,
  computeDeviceBreakdown,
  detectVisitorDevice,
  formatDateKey,
} from './analytics';

function makeMenu(overrides: Partial<DigitalMenu> = {}): DigitalMenu {
  return {
    id: 'menu-1',
    ownerId: 'u1',
    slug: 'royal-grill',
    name: 'Royal Grill',
    businessType: 'restaurant',
    themeId: 'classic_luxury',
    currency: 'IQD',
    language: 'ckb',
    status: 'published',
    coverPreset: 'steak',
    views: 0,
    itemCount: 2,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-19T10:00:00.000Z',
    categories: [
      {
        id: 'cat-1',
        ownerId: 'u1',
        menuId: 'menu-1',
        name: 'Mains',
        iconKey: 'flame',
        sortOrder: 0,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    ],
    items: [
      {
        id: 'item-1',
        ownerId: 'u1',
        menuId: 'menu-1',
        categoryId: 'cat-1',
        name: 'Kebab',
        price: 12000,
        imagePreset: 'kebab',
        available: true,
        featured: true,
        sortOrder: 0,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'item-2',
        ownerId: 'u1',
        menuId: 'menu-1',
        categoryId: 'cat-1',
        name: 'Tea',
        price: 2000,
        imagePreset: 'tea',
        available: true,
        featured: false,
        sortOrder: 1,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    ],
    ...overrides,
  };
}

test('detectVisitorDevice classifies mobile, tablet, and desktop accurately', () => {
  assert.equal(
    detectVisitorDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148'),
    'mobile'
  );
  assert.equal(
    detectVisitorDevice('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15'),
    'tablet'
  );
  assert.equal(
    detectVisitorDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0', 1440),
    'desktop'
  );
  assert.equal(detectVisitorDevice('', 390), 'mobile');
});

test('buildDailyAnalyticsSeries aggregates views and unique visitors across the date window', () => {
  const now = new Date(2026, 11, 19); // 2026-12-19 local
  assert.equal(formatDateKey(now), '2026-12-19');

  const visits: MenuVisitEvent[] = [
    {
      id: 'v1',
      menuId: 'menu-1',
      dateKey: '2026-12-19',
      device: 'mobile',
      visitorId: 'visitor_a',
      createdAt: '2026-12-19T08:00:00.000Z',
    },
    {
      id: 'v2',
      menuId: 'menu-1',
      dateKey: '2026-12-19',
      device: 'mobile',
      visitorId: 'visitor_a', // repeat visitor same day
      createdAt: '2026-12-19T09:00:00.000Z',
    },
    {
      id: 'v3',
      menuId: 'menu-1',
      dateKey: '2026-12-19',
      device: 'desktop',
      visitorId: 'visitor_b',
      createdAt: '2026-12-19T10:00:00.000Z',
    },
    {
      id: 'v4',
      menuId: 'menu-1',
      dateKey: '2026-12-17',
      device: 'tablet',
      visitorId: 'visitor_c',
      createdAt: '2026-12-17T10:00:00.000Z',
    },
  ];

  const series = buildDailyAnalyticsSeries(visits, 7, now, 'en');
  assert.equal(series.length, 7);
  assert.equal(series[6].dateKey, '2026-12-19');
  assert.equal(series[6].views, 3);
  assert.equal(series[6].visitors, 2);
  assert.equal(series[4].dateKey, '2026-12-17');
  assert.equal(series[4].views, 1);
  assert.equal(series[4].visitors, 1);
  assert.equal(series[0].views, 0);
});

test('computeDeviceBreakdown returns zeros when empty and accurate percentages summing to 100', () => {
  const empty = computeDeviceBreakdown([]);
  assert.deepEqual(
    empty.map((e) => e.pct),
    [0, 0, 0]
  );

  const visits: MenuVisitEvent[] = [
    { id: '1', menuId: 'm1', dateKey: '2026-12-19', device: 'mobile', visitorId: 'a', createdAt: '' },
    { id: '2', menuId: 'm1', dateKey: '2026-12-19', device: 'mobile', visitorId: 'b', createdAt: '' },
    { id: '3', menuId: 'm1', dateKey: '2026-12-19', device: 'mobile', visitorId: 'c', createdAt: '' },
    { id: '4', menuId: 'm1', dateKey: '2026-12-19', device: 'desktop', visitorId: 'd', createdAt: '' },
  ];
  const breakdown = computeDeviceBreakdown(visits);
  assert.equal(breakdown.find((b) => b.key === 'mobile')?.pct, 75);
  assert.equal(breakdown.find((b) => b.key === 'desktop')?.pct, 25);
  assert.equal(breakdown.find((b) => b.key === 'tablet')?.pct, 0);
});

test('computeAnalyticsSummary filters to owned menus and calculates accurate totals', () => {
  const now = new Date(2026, 11, 19);
  const menus = [
    makeMenu({ id: 'menu-1', name: 'Citadel Grill', views: 0 }),
    makeMenu({ id: 'menu-2', name: 'Roast Cafe', status: 'draft', views: 0, items: [] }),
  ];
  const visits: MenuVisitEvent[] = [
    { id: '1', menuId: 'menu-1', dateKey: '2026-12-19', device: 'mobile', visitorId: 'u1', createdAt: '' },
    { id: '2', menuId: 'menu-1', dateKey: '2026-12-19', device: 'mobile', visitorId: 'u2', createdAt: '' },
    { id: '3', menuId: 'menu-other', dateKey: '2026-12-19', device: 'desktop', visitorId: 'u3', createdAt: '' },
  ];

  const summary = computeAnalyticsSummary(menus, visits, 7, now, 'ckb');
  assert.equal(summary.totalViews, 2);
  assert.equal(summary.uniqueVisitors, 2);
  assert.equal(summary.todayViews, 2);
  assert.equal(summary.activeMenus, 2);
  assert.equal(summary.publishedMenus, 1);
  assert.equal(summary.totalProducts, 2);
  assert.equal(summary.hasRecordedVisits, true);
  assert.equal(summary.menuBreakdown[0].menuId, 'menu-1');
  assert.equal(summary.menuBreakdown[0].sharePct, 100);
});
