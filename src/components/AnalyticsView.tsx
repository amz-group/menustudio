import { useMemo, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  Eye,
  Monitor,
  QrCode,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
  Utensils,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AppLanguage, DigitalMenu, MenuVisitEvent } from '../types';
import { computeAnalyticsSummary } from '../utils/analytics';
import { getDict } from '../utils/i18n';

interface AnalyticsViewProps {
  menus: DigitalMenu[];
  visits: MenuVisitEvent[];
  loadingVisits?: boolean;
  onRefreshVisits?: () => Promise<void>;
  onOpenQr?: (menuId: string) => void;
  language: AppLanguage;
}

const DAY_RANGES = [7, 14, 30] as const;

export function AnalyticsView({
  menus,
  visits,
  loadingVisits = false,
  onRefreshVisits,
  onOpenQr,
  language,
}: AnalyticsViewProps) {
  const dict = getDict(language);
  const isKurdish = language === 'ckb';
  const [rangeDays, setRangeDays] = useState<(typeof DAY_RANGES)[number]>(7);
  const [selectedMenuFilter, setSelectedMenuFilter] = useState<string>('all');

  const scopedMenus = useMemo(() => {
    if (selectedMenuFilter === 'all') return menus;
    return menus.filter((m) => m.id === selectedMenuFilter);
  }, [menus, selectedMenuFilter]);

  const summary = useMemo(
    () => computeAnalyticsSummary(scopedMenus, visits, rangeDays, new Date(), language),
    [scopedMenus, visits, rangeDays, language]
  );

  const firstPublishedMenu = useMemo(
    () => menus.find((m) => m.status === 'published') ?? menus[0] ?? null,
    [menus]
  );

  const menuBarData = useMemo(
    () =>
      summary.menuBreakdown.map((row) => ({
        name: row.name.length > 14 ? `${row.name.slice(0, 14)}…` : row.name,
        views: row.views,
        items: row.itemsCount,
      })),
    [summary.menuBreakdown]
  );

  const pieData = summary.hasRecordedVisits
    ? summary.deviceBreakdown.filter((d) => d.count > 0)
    : [{ key: 'empty', count: 1, pct: 0, color: '#E8DFD1' }];

  const deviceMeta = {
    mobile: { label: dict.charts.mobile, icon: Smartphone },
    desktop: { label: dict.charts.desktop, icon: Monitor },
    tablet: { label: dict.charts.tablet, icon: Tablet },
  };

  return (
    <div className="space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#24160F] sm:text-[24px]">
            {dict.nav.analytics}
          </h1>
          <p className="mt-0.5 text-[13px] text-[#6C5A4C]">
            {isKurdish
              ? 'ئاماری ڕاستەوخۆی سکانکردنی کۆدی QR و بینینی مێنووەکانت'
              : 'Live QR code scans, unique guests, and per-menu performance'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {menus.length > 1 && (
            <select
              value={selectedMenuFilter}
              onChange={(e) => setSelectedMenuFilter(e.target.value)}
              aria-label={dict.nav.menus}
              className="h-9 rounded-xl border border-[#DFD2BE] bg-white px-3 text-[12.5px] font-medium text-[#24160F] focus:border-[#B0843B] focus:outline-none"
            >
              <option value="all">
                {isKurdish ? 'هەموو مێنووەکان' : 'All Menus'}
              </option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex rounded-xl border border-[#DFD2BE] bg-white p-0.5 text-[12px]">
            {DAY_RANGES.map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRangeDays(days)}
                className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                  rangeDays === days
                    ? 'bg-[#21130C] text-[#FAF0DD]'
                    : 'text-[#6C5A4C] hover:text-[#24160F]'
                }`}
              >
                {isKurdish ? `${days} ڕۆژ` : `${days}d`}
              </button>
            ))}
          </div>

          {onRefreshVisits && (
            <button
              type="button"
              onClick={() => void onRefreshVisits()}
              disabled={loadingVisits}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#DFD2BE] bg-white px-3 text-[12.5px] font-medium text-[#3D2B20] transition-colors hover:bg-[#F3ECE1] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#A67B35] ${loadingVisits ? 'animate-spin' : ''}`}
              />
              <span>{isKurdish ? 'نوێکردنەوە' : 'Refresh'}</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4">
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.totalViews}</span>
            <Eye className="h-4 w-4 shrink-0 text-[#A67B35]" />
          </div>
          <div className="mt-1.5 font-mono-nums text-[22px] font-bold text-[#24160F] tabular-nums sm:text-[25px]">
            {summary.totalViews.toLocaleString('en-US')}
          </div>
          <div className="mt-0.5 text-[11px] text-[#6C5A4C] tabular-nums">
            {isKurdish
              ? `ئەمڕۆ: ${summary.todayViews}`
              : `Today: ${summary.todayViews}`}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.uniqueVisitors}</span>
            <Users className="h-4 w-4 shrink-0 text-[#A67B35]" />
          </div>
          <div className="mt-1.5 font-mono-nums text-[22px] font-bold text-[#24160F] tabular-nums sm:text-[25px]">
            {summary.uniqueVisitors.toLocaleString('en-US')}
          </div>
          <div className="mt-0.5 text-[11px] text-[#6C5A4C]">
            {isKurdish ? 'میوانی جیاواز' : 'Distinct guests'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.activeMenus}</span>
            <Utensils className="h-4 w-4 shrink-0 text-[#A67B35]" />
          </div>
          <div className="mt-1.5 font-mono-nums text-[22px] font-bold text-[#24160F] tabular-nums sm:text-[25px]">
            {summary.activeMenus}
          </div>
          <div className="mt-0.5 text-[11px] text-[#2C6B46] tabular-nums">
            {summary.publishedMenus} {dict.status.published}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.totalProducts}</span>
            <BarChart3 className="h-4 w-4 shrink-0 text-[#A67B35]" />
          </div>
          <div className="mt-1.5 font-mono-nums text-[22px] font-bold text-[#24160F] tabular-nums sm:text-[25px]">
            {summary.totalProducts}
          </div>
          <div className="mt-0.5 text-[11px] text-[#6C5A4C]">
            {isKurdish ? 'کۆی خواردن و خواردنەوە' : 'Total menu items'}
          </div>
        </div>
      </div>

      {/* Helpful live-tracking guide banner when no visits recorded yet */}
      {!summary.hasRecordedVisits && firstPublishedMenu && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DFC592] bg-[#FBF1DE] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[13.5px] font-bold text-[#4E330B]">
              {isKurdish
                ? 'ئاماری ڕاستەوخۆ چالاکە — چاوەڕێی یەکەم سەردانیکەرین'
                : 'Live Analytics Active — Waiting for Your First Guest Scan'}
            </div>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6E4B17]">
              {firstPublishedMenu.status === 'published'
                ? isKurdish
                  ? 'هەر کاتێک کڕیارێک کۆدی QR سکان بکات یان لینکی مێنووەکەت بکاتەوە، بینین و جۆری ئامێرەکە ڕاستەوخۆ لێرە تۆمار دەبن.'
                  : 'Whenever a guest scans your QR code or opens your published menu link, views and device stats record here automatically.'
                : isKurdish
                ? 'سەرەتا مێنووەکەت بڵاوبکەرەوە (Published) بۆ ئەوەی سکانکردنی کۆدی QR تۆمار بکرێت.'
                : 'Publish your menu first so guest QR scans and link visits can be tracked live.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {firstPublishedMenu.status === 'published' && (
              <a
                href={`/?menu=${encodeURIComponent(firstPublishedMenu.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{isKurdish ? 'کردنەوەی مێنوو و تاقیکردنەوە' : 'Open Live Menu'}</span>
              </a>
            )}
            {onOpenQr && (
              <button
                type="button"
                onClick={() => onOpenQr(firstPublishedMenu.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4B684] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#4E330B] hover:bg-[#FAF4E8]"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{dict.nav.qr}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#24160F]">
                {dict.charts.performanceTitle}
              </h2>
              <p className="text-[12px] text-[#8F7C6B]">
                {isKurdish
                  ? `دوایین ${rangeDays} ڕۆژ · بینین و سەردانیکەران`
                  : `Last ${rangeDays} days · views & unique visitors`}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#6C5A4C]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#B0843B]" />
                {dict.charts.viewsLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#DFC592]" />
                {isKurdish ? 'میوان' : 'Guests'}
              </span>
            </div>
          </div>

          <div className="h-[240px] w-full min-w-0" dir="ltr">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={summary.dailySeries}
                margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD1" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fontSize: 11, fill: '#7D6A59' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#7D6A59' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    Number(value ?? 0).toLocaleString('en-US'),
                    name === 'views'
                      ? dict.charts.viewsLabel
                      : dict.kpis.uniqueVisitors,
                  ]}
                  contentStyle={{
                    backgroundColor: '#24160F',
                    borderColor: '#B0843B',
                    borderRadius: '10px',
                    color: '#FAF3E6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" fill="#B0843B" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="visitors" fill="#DFC592" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          <h2 className="mb-3 text-[15.5px] font-semibold text-[#24160F]">
            {dict.charts.devicesTitle}
          </h2>
          <div
            className="flex min-h-[240px] flex-col items-center justify-center gap-5 sm:flex-row sm:gap-6"
            dir="ltr"
          >
            <div className="relative h-[172px] w-[172px] shrink-0 sm:h-[190px] sm:w-[190px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="key"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={summary.hasRecordedVisits ? 2 : 0}
                    stroke="none"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-nums text-[22px] font-bold leading-none text-[#24160F] tabular-nums">
                  {summary.totalViews.toLocaleString('en-US')}
                </span>
                <span className="mt-1 text-[11px] text-[#7D6A59]">
                  {dict.charts.viewsLabel}
                </span>
              </div>
            </div>

            <div className="w-full max-w-[240px] space-y-2.5 text-[13px] sm:w-auto sm:min-w-[165px]">
              {summary.deviceBreakdown.map((d) => {
                const meta = deviceMeta[d.key];
                const Icon = meta.icon;
                return (
                  <div
                    key={d.key}
                    dir={isKurdish ? 'rtl' : 'ltr'}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="flex items-center gap-2 text-[#5B493B]">
                      <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: d.color }} />
                      <span>{meta.label}</span>
                    </span>
                    <span className="font-mono-nums font-semibold text-[#24160F] tabular-nums">
                      {d.pct}%{' '}
                      <span className="text-[11px] font-normal text-[#8F7C6B]">({d.count})</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Per-Menu Performance Chart & Breakdown */}
      {summary.menuBreakdown.length > 0 && (
        <section className="min-w-0 space-y-4 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#24160F]">
                {isKurdish ? 'ئەدای هەر مێنوویەک' : 'Performance by Menu'}
              </h2>
              <p className="text-[12px] text-[#8F7C6B]">
                {isKurdish
                  ? 'بەراوردی بینینەکان و ژمارەی بەرهەمەکان بۆ هەر مێنوویەک'
                  : 'Comparison of views and catalog size across your menus'}
              </p>
            </div>
          </div>

          <div className="h-[210px] w-full min-w-0" dir="ltr">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={menuBarData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD1" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#7D6A59' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#7D6A59' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    Number(value ?? 0).toLocaleString('en-US'),
                    name === 'views' ? dict.table.views : dict.table.items,
                  ]}
                  contentStyle={{
                    backgroundColor: '#24160F',
                    borderColor: '#B0843B',
                    borderRadius: '10px',
                    color: '#FAF3E6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" fill="#8D6328" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="items" fill="#D5B67C" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-2.5 md:hidden">
            {summary.menuBreakdown.map((row) => (
              <div
                key={row.menuId}
                className="rounded-xl border border-[#EAE0D1] bg-white p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-bold text-[#24160F]">{row.name}</div>
                    <div dir="ltr" className="truncate font-mono-nums text-[11px] text-[#8F7C6B]">
                      /{row.slug}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[11.5px] font-semibold ${
                      row.status === 'published' ? 'text-[#2C6B46]' : 'text-[#9C6B16]'
                    }`}
                  >
                    {row.status === 'published' ? dict.status.published : dict.status.draft}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-[#FAF6F0] p-2.5 text-center text-[12px]">
                  <div>
                    <div className="text-[10.5px] text-[#7D6A59]">{dict.table.views}</div>
                    <div className="font-mono-nums font-bold text-[#24160F]">{row.views}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-[#7D6A59]">
                      {isKurdish ? 'میوان' : 'Guests'}
                    </div>
                    <div className="font-mono-nums font-bold text-[#24160F]">
                      {row.uniqueVisitors}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-[#7D6A59]">{dict.table.items}</div>
                    <div className="font-mono-nums font-bold text-[#24160F]">{row.itemsCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#EAE0D1] bg-white md:block">
            <table className="w-full min-w-[540px] text-start text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE6D8] bg-[#FAF6F0] text-[#6C5A4C]">
                  <th className="px-4 py-2.5 text-start font-semibold">{dict.table.name}</th>
                  <th className="px-4 py-2.5 text-center font-semibold">{dict.table.status}</th>
                  <th className="px-4 py-2.5 text-center font-semibold">{dict.table.items}</th>
                  <th className="px-4 py-2.5 text-center font-semibold">{dict.table.views}</th>
                  <th className="px-4 py-2.5 text-center font-semibold">
                    {isKurdish ? 'میوانی جیاواز' : 'Unique Guests'}
                  </th>
                  <th className="px-4 py-2.5 text-end font-semibold">{dict.table.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E8DA]">
                {summary.menuBreakdown.map((row) => (
                  <tr key={row.menuId} className="hover:bg-[#FCF9F4]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#24160F]">{row.name}</div>
                      <div dir="ltr" className="font-mono-nums text-[11px] text-[#8F7C6B]">
                        /{row.slug}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`font-semibold ${
                          row.status === 'published' ? 'text-[#2C6B46]' : 'text-[#9C6B16]'
                        }`}
                      >
                        {row.status === 'published' ? dict.status.published : dict.status.draft}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono-nums tabular-nums">
                      {row.itemsCount}
                    </td>
                    <td className="px-4 py-3 text-center font-mono-nums font-bold text-[#24160F] tabular-nums">
                      {row.views.toLocaleString('en-US')}
                    </td>
                    <td className="px-4 py-3 text-center font-mono-nums tabular-nums">
                      {row.uniqueVisitors.toLocaleString('en-US')}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        {row.status === 'published' && (
                          <a
                            href={`/?menu=${encodeURIComponent(row.slug)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C5] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#3D2B20] hover:bg-[#F3ECE1]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>{isKurdish ? 'کردنەوە' : 'Open'}</span>
                          </a>
                        )}
                        {onOpenQr && (
                          <button
                            type="button"
                            onClick={() => onOpenQr(row.menuId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C5] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#3D2B20] hover:bg-[#F3ECE1]"
                          >
                            <QrCode className="h-3 w-3" />
                            <span>QR</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
