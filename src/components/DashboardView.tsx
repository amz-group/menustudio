import {
  Box,
  Eye,
  Monitor,
  Pencil,
  Plus,
  QrCode,
  Smartphone,
  Tablet,
  Trash2,
  Users,
  Utensils,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { DishVisual } from './DishVisual';
import { MobileMenuPreview } from './MobileMenuPreview';

interface DashboardViewProps {
  menus: DigitalMenu[];
  visits: MenuVisitEvent[];
  selectedMenu: DigitalMenu | null;
  language: AppLanguage;
  showWatermark: boolean;
  onAddMenu: () => void;
  onSelectMenu: (menuId: string) => void;
  onEditMenu: (menuId: string) => void;
  onOpenQr: (menuId: string) => void;
  onDeleteMenu: (menuId: string) => void;
  onOpenCustomerView: (menu: DigitalMenu) => void;
}

export function DashboardView({
  menus,
  visits,
  selectedMenu,
  language,
  showWatermark,
  onAddMenu,
  onSelectMenu,
  onEditMenu,
  onOpenQr,
  onDeleteMenu,
  onOpenCustomerView,
}: DashboardViewProps) {
  const dict = getDict(language);
  const analytics = computeAnalyticsSummary(menus, visits, 7, new Date(), language);
  const previewMenu = selectedMenu ?? menus[0] ?? null;

  const viewsByMenuId = new Map(
    analytics.menuBreakdown.map((row) => [row.menuId, row.views] as const)
  );

  const chartSeries = analytics.dailySeries;
  const pieData = analytics.hasRecordedVisits
    ? analytics.deviceBreakdown.filter((d) => d.count > 0)
    : [{ key: 'empty', count: 1, pct: 0, color: '#E8DFD1' }];

  const kpiCards = [
    {
      label: dict.kpis.activeMenus,
      value: analytics.activeMenus.toLocaleString('en-US'),
      sub: `${analytics.publishedMenus} ${dict.status.published}`,
      icon: Utensils,
    },
    {
      label: dict.kpis.totalProducts,
      value: analytics.totalProducts.toLocaleString('en-US'),
      sub: '',
      icon: Box,
    },
    {
      label: dict.kpis.totalViews,
      value: analytics.totalViews.toLocaleString('en-US'),
      sub:
        analytics.todayViews > 0
          ? language === 'ckb'
            ? `+${analytics.todayViews} ئەمڕۆ`
            : `+${analytics.todayViews} today`
          : '',
      positive: analytics.todayViews > 0,
      icon: Eye,
    },
    {
      label: dict.kpis.uniqueVisitors,
      value: analytics.uniqueVisitors.toLocaleString('en-US'),
      sub: '',
      positive: analytics.uniqueVisitors > 0,
      icon: Users,
    },
  ];

  const deviceLabels: Record<string, { label: string; icon: typeof Smartphone }> = {
    mobile: { label: dict.charts.mobile, icon: Smartphone },
    desktop: { label: dict.charts.desktop, icon: Monitor },
    tablet: { label: dict.charts.tablet, icon: Tablet },
  };

  return (
    <div className="space-y-5">
      {/* Luxury welcome banner with warm cloche sheen */}
      <section
        className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#E6DCCD] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
        style={{
          background:
            'linear-gradient(120deg, #FCF9F4 0%, #F4EADF 58%, #E7D4B6 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 end-14 h-36 w-56 rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(196,152,74,0.45) 0%, rgba(196,152,74,0) 70%)',
          }}
        />
        <div className="relative z-10 max-w-xl">
          <h1 className="text-[21px] font-bold tracking-tight text-[#24160F] sm:text-[26px]">
            {dict.welcomeTitle}
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-[#6C5A4C] sm:text-[13.5px]">
            {dict.welcomeSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onAddMenu}
          className="btn-brass relative z-10 inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{dict.addMenu}</span>
        </button>
      </section>

      {/* Main split: Analytics + Table | Live Mobile Preview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px] items-start">
        <div className="min-w-0 space-y-5">
          {/* 4-column KPI strip */}
          <div className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4">
            {kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="flex flex-col items-start gap-2.5 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:flex-row sm:items-center sm:gap-3.5 sm:p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5D5BC] bg-[#F5ECDE] text-[#9A6F2B] sm:h-11 sm:w-11">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.7} />
                  </div>
                  <div className="min-w-0 w-full">
                    <div className="font-mono-nums text-[19px] font-bold leading-none text-[#24160F] tabular-nums sm:text-[21px]">
                      {kpi.value}
                    </div>
                    <div className="mt-1 truncate text-[11.5px] text-[#6C5A4C] sm:text-[12px]">
                      {kpi.label}
                    </div>
                    {kpi.sub && (
                      <div
                        dir={kpi.positive ? 'ltr' : undefined}
                        className={`mt-0.5 inline-block text-[11px] font-medium tabular-nums ${
                          kpi.positive ? 'text-[#2C6B46]' : 'text-[#8F7C6B]'
                        }`}
                      >
                        {kpi.sub}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <section className="min-w-0 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15.5px] font-semibold text-[#24160F]">
                    {dict.charts.performanceTitle}
                  </h2>
                  <p className="text-[12px] text-[#8F7C6B]">
                    {dict.charts.performanceSubtitle}
                  </p>
                </div>
              </div>
              <div className="h-[210px] w-full min-w-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <AreaChart
                    data={chartSeries}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="krdGoldFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B88B3E" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#B88B3E" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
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
                      formatter={(value: unknown) => [
                        Number(value ?? 0).toLocaleString('en-US'),
                        dict.charts.viewsLabel,
                      ]}
                      contentStyle={{
                        backgroundColor: '#24160F',
                        borderColor: '#B0843B',
                        borderRadius: '10px',
                        color: '#FAF3E6',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      stroke="#A97A31"
                      strokeWidth={2.4}
                      fill="url(#krdGoldFill)"
                      dot={{ r: 3.5, fill: '#FCF9F4', stroke: '#A97A31', strokeWidth: 2 }}
                      activeDot={{ r: 5, fill: '#B0843B', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="flex min-w-0 flex-col rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
              <h2 className="text-[15.5px] font-semibold text-[#24160F]">
                {dict.charts.devicesTitle}
              </h2>
              <div className="mt-2 flex flex-1 flex-col items-center justify-center gap-4 sm:flex-row lg:flex-col 2xl:flex-row">
                <div className="relative h-[156px] w-[156px] shrink-0" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="count"
                        nameKey="key"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={analytics.hasRecordedVisits ? 2 : 0}
                        stroke="none"
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono-nums text-[19px] font-bold leading-none text-[#24160F] tabular-nums">
                      {analytics.totalViews.toLocaleString('en-US')}
                    </span>
                    <span className="mt-1 text-[11px] text-[#7D6A59]">
                      {dict.charts.viewsLabel}
                    </span>
                  </div>
                </div>
                <div className="w-full space-y-2 sm:w-auto sm:min-w-[120px] lg:w-full 2xl:w-auto">
                  {analytics.deviceBreakdown.map((d) => {
                    const meta = deviceLabels[d.key];
                    const Icon = meta.icon;
                    return (
                      <div key={d.key} className="flex items-center justify-between gap-3 text-[12.5px]">
                        <span className="flex items-center gap-2 text-[#5B493B]">
                          <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: d.color }} />
                          <span>{meta.label}</span>
                        </span>
                        <span className="font-mono-nums font-semibold text-[#24160F] tabular-nums">
                          {d.pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Recent Menus — Mobile Cards + Desktop Table */}
          <section className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-[15.5px] font-semibold text-[#24160F]">{dict.recentMenus}</h2>
              <span className="text-[12px] text-[#8F7C6B] tabular-nums">
                {menus.length} {dict.kpis.activeMenus}
              </span>
            </div>

            {menus.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D5C5AD] p-8 text-center">
                <p className="text-sm text-[#6C5A4C]">{dict.common.noResults}</p>
                <button
                  type="button"
                  onClick={onAddMenu}
                  className="btn-brass mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
                >
                  <Plus className="h-4 w-4" />
                  {dict.addMenu}
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Stacked Cards (< md) */}
                <div className="space-y-3 md:hidden">
                  {menus.map((menu) => {
                    const isSelected = previewMenu?.id === menu.id;
                    return (
                      <div
                        key={menu.id}
                        onClick={() => onSelectMenu(menu.id)}
                        className={`rounded-xl border p-3.5 transition-colors ${
                          isSelected
                            ? 'border-[#C9A258] bg-[#F6EEE0]'
                            : 'border-[#EAE0D1] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <DishVisual
                            preset={menu.coverPreset}
                            alt={menu.name}
                            className="h-12 w-14 shrink-0 rounded-xl"
                            iconClassName="h-5 w-5"
                            showSheen={false}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="truncate text-[14px] font-bold text-[#24160F]">
                                {menu.name}
                              </div>
                              <span
                                className={`shrink-0 text-[11.5px] font-semibold ${
                                  menu.status === 'published'
                                    ? 'text-[#2C6B46]'
                                    : 'text-[#9C6B16]'
                                }`}
                              >
                                {menu.status === 'published'
                                  ? dict.status.published
                                  : dict.status.draft}
                              </span>
                            </div>
                            <div className="mt-0.5 truncate text-[11.5px] text-[#7D6A59]">
                              {dict.businessTypes[menu.businessType]} ·{' '}
                              <span dir="ltr" className="inline-block font-mono-nums">
                                /{menu.slug}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-[#6C5A4C] tabular-nums">
                              <span>
                                {menu.items.length} {dict.table.items}
                              </span>
                              <span>·</span>
                              <span>
                                {(viewsByMenuId.get(menu.id) ?? menu.views ?? 0).toLocaleString('en-US')} {dict.table.views}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div
                          className="mt-3 flex items-center gap-1.5 border-t border-[#EFE6D8] pt-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onEditMenu(menu.id)}
                            className="btn-brass inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-semibold"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>{dict.common.edit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenCustomerView(menu)}
                            aria-label={`${dict.common.preview} ${menu.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD2BE] bg-white text-[#5A483B] hover:bg-[#F3ECE1]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenQr(menu.id)}
                            aria-label={`QR ${menu.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD2BE] bg-white text-[#5A483B] hover:bg-[#F3ECE1]"
                          >
                            <QrCode className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMenu(menu.id)}
                            aria-label={`${dict.common.delete} ${menu.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ECE2D4] bg-white text-[#8F7C6B] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[600px] text-start text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E6DCCD] text-[12px] text-[#7D6A59]">
                        <th className="pb-2.5 text-start font-medium">{dict.table.name}</th>
                        <th className="pb-2.5 text-center font-medium">{dict.table.items}</th>
                        <th className="pb-2.5 text-center font-medium">{dict.table.views}</th>
                        <th className="pb-2.5 text-center font-medium">{dict.table.status}</th>
                        <th className="pb-2.5 text-start font-medium">{dict.table.updated}</th>
                        <th className="pb-2.5 text-end font-medium">{dict.table.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE7DA]">
                      {menus.map((menu) => {
                        const isSelected = previewMenu?.id === menu.id;
                        return (
                          <tr
                            key={menu.id}
                            onClick={() => onSelectMenu(menu.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-[#F3EADD]/75' : 'hover:bg-[#F5EFE6]/60'
                            }`}
                          >
                            <td className="py-3 pe-3">
                              <div className="flex items-center gap-3">
                                <DishVisual
                                  preset={menu.coverPreset}
                                  alt={menu.name}
                                  className="h-9 w-12 shrink-0 rounded-lg"
                                  iconClassName="h-4 w-4"
                                  showSheen={false}
                                />
                                <div className="min-w-0">
                                  <div className="truncate font-semibold text-[#24160F]">
                                    {menu.name}
                                  </div>
                                  <div className="text-[11.5px] text-[#8F7C6B]">
                                    {dict.businessTypes[menu.businessType]} ·{' '}
                                    <span dir="ltr" className="inline-block font-mono-nums">
                                      /{menu.slug}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 text-center font-mono-nums text-[#24160F] tabular-nums">
                              {menu.items.length}
                            </td>
                            <td className="py-3 text-center font-mono-nums text-[#24160F] tabular-nums">
                              {(viewsByMenuId.get(menu.id) ?? menu.views ?? 0).toLocaleString('en-US')}
                            </td>
                            <td className="py-3 text-center">
                              <span
                                className={`text-[12px] font-semibold ${
                                  menu.status === 'published'
                                    ? 'text-[#2C6B46]'
                                    : 'text-[#9C6B16]'
                                }`}
                              >
                                {menu.status === 'published'
                                  ? dict.status.published
                                  : dict.status.draft}
                              </span>
                            </td>
                            <td className="py-3 font-mono-nums text-[12px] text-[#7D6A59] tabular-nums whitespace-nowrap">
                              {menu.updatedAt.slice(0, 10)}
                            </td>
                            <td
                              className="py-3 text-end"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onOpenCustomerView(menu)}
                                  aria-label={`${dict.common.preview} ${menu.name}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6C5A4C] hover:bg-[#EAE0D1] hover:text-[#24160F]"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onEditMenu(menu.id)}
                                  aria-label={`${dict.common.edit} ${menu.name}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6C5A4C] hover:bg-[#EAE0D1] hover:text-[#24160F]"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenQr(menu.id)}
                                  aria-label={`QR ${menu.name}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6C5A4C] hover:bg-[#EAE0D1] hover:text-[#24160F]"
                                >
                                  <QrCode className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteMenu(menu.id)}
                                  aria-label={`${dict.common.delete} ${menu.name}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8F7C6B] hover:bg-red-50 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Right Live Mobile Preview Rail */}
        <aside className="w-full rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 xl:sticky xl:top-20">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#24160F]">
              <Eye className="h-4 w-4 text-[#A67B35]" />
              <span>{dict.livePreview}</span>
            </div>
          </div>
          {previewMenu ? (
            <>
              <MobileMenuPreview
                menu={previewMenu}
                compact
                showWatermark={showWatermark}
              />
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEditMenu(previewMenu.id)}
                  className="rounded-xl border border-[#D5C5AD] bg-white px-3 py-2 text-[12px] font-medium text-[#24160F] hover:bg-[#F4EDE2]"
                >
                  {dict.common.edit}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCustomerView(previewMenu)}
                  className="btn-brass rounded-xl px-3 py-2 text-[12px] font-semibold"
                >
                  {dict.common.preview}
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-[#D5C5AD] p-6 text-center text-xs text-[#7D6A59]">
              {dict.common.noResults}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
