import { useState } from 'react';
import { Copy, Eye, Pencil, Plus, QrCode, Trash2 } from 'lucide-react';
import type { AppLanguage, BusinessType, DigitalMenu, PlanId } from '../types';
import { getDict } from '../utils/i18n';
import { canCreateMenu, getPlanLimits } from '../utils/plans';
import { SHOWCASE_TEMPLATES } from '../utils/seedData';
import { getThemeConfig } from '../utils/themes';
import { DishVisual } from './DishVisual';

interface MenusListViewProps {
  menus: DigitalMenu[];
  language: AppLanguage;
  planId: PlanId;
  searchQuery: string;
  onAddMenu: () => void;
  onEditMenu: (menuId: string) => void;
  onOpenQr: (menuId: string) => void;
  onDuplicateMenu: (menu: DigitalMenu) => void;
  onDeleteMenu: (menuId: string) => void;
  onOpenCustomerView: (menu: DigitalMenu) => void;
  onUpgradePrompt: () => void;
}

export function MenusListView({
  menus,
  language,
  planId,
  searchQuery,
  onAddMenu,
  onEditMenu,
  onOpenQr,
  onDuplicateMenu,
  onDeleteMenu,
  onOpenCustomerView,
  onUpgradePrompt,
}: MenusListViewProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | BusinessType>('all');
  const dict = getDict(language);
  const limits = getPlanLimits(planId);
  const atLimit = !canCreateMenu(planId, menus.length);

  const visibleMenus = menus.filter((menu) => {
    if (typeFilter !== 'all' && menu.businessType !== typeFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      menu.name.toLowerCase().includes(q) ||
      menu.slug.toLowerCase().includes(q) ||
      (menu.subtitle ?? '').toLowerCase().includes(q)
    );
  });

  const filters: Array<'all' | BusinessType> = ['all', 'restaurant', 'cafe', 'sweets'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#24160F] sm:text-[24px]">{dict.nav.menus}</h1>
          <p className="mt-0.5 text-[13px] text-[#6C5A4C] tabular-nums">
            {menus.length} / {limits.maxMenus} · {dict.plans[planId]}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddMenu}
          className="btn-brass inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>{dict.addMenu}</span>
        </button>
      </div>

      {/* Free limit calm alert banner */}
      {atLimit && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DFC592] bg-[#FBF1DE] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <div className="text-[13.5px] font-semibold text-[#5E3E0F]">
              {dict.plans.limitReachedTitle}
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#7A541C]">
              {dict.plans.limitReachedMenu}
            </p>
          </div>
          <button
            type="button"
            onClick={onUpgradePrompt}
            className="btn-brass w-full shrink-0 rounded-xl px-4 py-2 text-[12.5px] font-semibold whitespace-nowrap sm:w-auto"
          >
            {dict.plans.upgradeNow}
          </button>
        </div>
      )}

      {/* Segmented business type filter */}
      <div className="no-scrollbar -mx-1 flex max-w-full items-center overflow-x-auto px-1">
        <div className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E6DCCD] bg-[#F3ECE1] p-1">
          {filters.map((filter) => {
            const active = typeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setTypeFilter(filter)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors sm:px-3.5 ${
                  active
                    ? 'bg-[#FCF9F4] text-[#24160F] shadow-xs'
                    : 'text-[#6C5A4C] hover:text-[#24160F]'
                }`}
              >
                {dict.businessTypes[filter]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active menus grid */}
      {visibleMenus.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5C5AD] bg-[#FCF9F4] p-10 text-center">
          <p className="text-sm text-[#6C5A4C]">{dict.common.noResults}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleMenus.map((menu) => {
            const theme = getThemeConfig(menu.themeId);
            return (
              <article
                key={menu.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4]"
              >
                <div className="relative h-36 overflow-hidden">
                  <DishVisual
                    preset={menu.coverPreset}
                    alt={menu.name}
                    className="h-full w-full"
                    iconClassName="h-11 w-11"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3 text-white">
                    <div className="text-[11px] text-[#E9D7BC]">
                      {dict.businessTypes[menu.businessType]} ·{' '}
                      {language === 'ckb' ? theme.nameKu : theme.nameEn}
                    </div>
                    <h2 className="truncate text-[16px] font-bold">{menu.name}</h2>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#6C5A4C] tabular-nums">
                    <span>
                      {menu.categories.length} {dict.nav.categories} · {menu.items.length}{' '}
                      {dict.table.items}
                    </span>
                    <span
                      className={`font-semibold ${
                        menu.status === 'published' ? 'text-[#2C6B46]' : 'text-[#9C6B16]'
                      }`}
                    >
                      {menu.status === 'published'
                        ? dict.status.published
                        : dict.status.draft}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#ECE2D4] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onEditMenu(menu.id)}
                      className="btn-brass inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{dict.common.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenQr(menu.id)}
                      aria-label={`QR ${menu.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D5C5AD] bg-white text-[#4A382C] hover:bg-[#F3ECE1]"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCustomerView(menu)}
                      aria-label={`${dict.common.preview} ${menu.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D5C5AD] bg-white text-[#4A382C] hover:bg-[#F3ECE1]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateMenu(menu)}
                      aria-label={`${dict.common.duplicate} ${menu.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D5C5AD] bg-white text-[#4A382C] hover:bg-[#F3ECE1]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMenu(menu.id)}
                      aria-label={`${dict.common.delete} ${menu.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6DCCD] bg-white text-[#8F7C6B] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Ready-made Restaurant / Cafe / Sweets Starter Templates */}
      <section className="pt-2">
        <h2 className="text-[16px] font-semibold text-[#24160F]">
          {language === 'ckb'
            ? 'نموونەی ئامادەکراو (چێشتخانە · کافی · شیرینەمەنی)'
            : 'Ready Starter Templates (Restaurant · Cafe · Sweets)'}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SHOWCASE_TEMPLATES.map((tpl) => {
            const theme = getThemeConfig(tpl.themeId);
            return (
              <div
                key={tpl.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <DishVisual
                    preset={tpl.coverPreset}
                    alt={tpl.name}
                    className="h-12 w-12 shrink-0 rounded-xl"
                    iconClassName="h-5 w-5"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-semibold text-[#24160F]">
                      {tpl.name}
                    </div>
                    <div className="truncate text-[11.5px] text-[#7D6A59]">
                      {dict.businessTypes[tpl.businessType]} ·{' '}
                      {language === 'ckb' ? theme.nameKu : theme.nameEn}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDuplicateMenu(tpl)}
                  className="shrink-0 rounded-xl border border-[#C9B390] bg-white px-3 py-1.5 text-[12px] font-medium text-[#5C3F17] hover:bg-[#F5ECDE]"
                >
                  {language === 'ckb' ? 'بەکارهێنان' : 'Use'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
