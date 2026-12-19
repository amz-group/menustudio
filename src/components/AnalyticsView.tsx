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
import type { AppLanguage, DigitalMenu } from '../types';
import { getDict } from '../utils/i18n';
import { computeStudioKpis } from '../utils/plans';
import { DEVICE_BREAKDOWN, PERFORMANCE_SERIES } from '../utils/seedData';

interface AnalyticsViewProps {
  menus: DigitalMenu[];
  language: AppLanguage;
}

export function AnalyticsView({ menus, language }: AnalyticsViewProps) {
  const dict = getDict(language);
  const kpis = computeStudioKpis(menus);

  const chartSeries =
    kpis.totalViews > 0
      ? PERFORMANCE_SERIES
      : PERFORMANCE_SERIES.map((pt) => ({ ...pt, views: 0, visitors: 0 }));

  const menuBarData = menus.map((m) => ({
    name: m.name.slice(0, 16),
    views: m.views || 0,
    items: m.items.length,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#24160F]">{dict.nav.analytics}</h1>
        <p className="mt-0.5 text-[13px] text-[#6C5A4C]">{dict.charts.performanceSubtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4">
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.totalViews}</div>
          <div className="mt-1 font-mono-nums text-[20px] font-bold text-[#24160F] tabular-nums sm:text-[24px]">
            {kpis.totalViews.toLocaleString('en-US')}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.uniqueVisitors}</div>
          <div className="mt-1 font-mono-nums text-[20px] font-bold text-[#24160F] tabular-nums sm:text-[24px]">
            {kpis.uniqueVisitors.toLocaleString('en-US')}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.activeMenus}</div>
          <div className="mt-1 font-mono-nums text-[20px] font-bold text-[#24160F] tabular-nums sm:text-[24px]">
            {kpis.activeMenus}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5 sm:p-4">
          <div className="truncate text-[12px] text-[#7D6A59]">{dict.kpis.totalProducts}</div>
          <div className="mt-1 font-mono-nums text-[20px] font-bold text-[#24160F] tabular-nums sm:text-[24px]">
            {kpis.totalProducts}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          <h2 className="mb-3 text-[15.5px] font-semibold text-[#24160F]">
            {dict.charts.performanceTitle}
          </h2>
          <div className="h-[240px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD1" vertical={false} />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#7D6A59' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7D6A59' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#24160F',
                    borderColor: '#B0843B',
                    borderRadius: '10px',
                    color: '#FAF3E6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="views" fill="#B0843B" radius={[6, 6, 0, 0]} />
                <Bar dataKey="visitors" fill="#DFC592" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          <h2 className="mb-3 text-[15.5px] font-semibold text-[#24160F]">
            {dict.charts.devicesTitle}
          </h2>
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-5 sm:flex-row sm:gap-6" dir="ltr">
            <div className="h-[172px] w-[172px] shrink-0 sm:h-[190px] sm:w-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DEVICE_BREAKDOWN.map((d) => ({ name: d.key, value: d.pct }))}
                    dataKey="value"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {DEVICE_BREAKDOWN.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full max-w-[220px] space-y-2.5 text-[13px] sm:w-auto sm:min-w-[140px]">
              {DEVICE_BREAKDOWN.map((d) => (
                <div key={d.key} className="flex items-center justify-between gap-5">
                  <span className="flex items-center gap-2 text-[#5B493B]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                    <span>
                      {d.key === 'mobile'
                        ? dict.charts.mobile
                        : d.key === 'desktop'
                        ? dict.charts.desktop
                        : dict.charts.tablet}
                    </span>
                  </span>
                  <span className="font-mono-nums font-semibold tabular-nums">{d.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {menuBarData.length > 0 && (
        <section className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5">
          <h2 className="mb-3 text-[15.5px] font-semibold text-[#24160F]">
            {dict.recentMenus}
          </h2>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={menuBarData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DFD1" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7D6A59' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#7D6A59' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="views" fill="#8D6328" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
