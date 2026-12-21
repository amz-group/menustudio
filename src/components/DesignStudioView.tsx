import { useState } from 'react';
import {
  AlignJustify,
  Check,
  Crown,
  LayoutGrid,
  List,
  Lock,
  Monitor,
  PanelsTopLeft,
  RotateCcw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type {
  AppLanguage,
  DigitalMenu,
  MenuCardStyle,
  MenuCornerRadius,
  MenuCoverHeight,
  MenuDesignOptions,
  MenuFontStyle,
  MenuHeaderStyle,
  MenuLayoutStyle,
  MenuPriceStyle,
  MenuThemeId,
  PlanId,
} from '../types';
import { getDict } from '../utils/i18n';
import { getPlanLimits, isThemeUnlocked } from '../utils/plans';
import { sanitizeImageSource } from '../utils/imageUpload';
import { DEFAULT_DESIGN_OPTIONS, resolveDesignOptions } from '../utils/designOptions';
import { getThemeConfig, THEME_LIST } from '../utils/themes';
import { ImageUploadField } from './ImageUploadField';
import { MobileMenuPreview, type PreviewDeviceMode } from './MobileMenuPreview';

interface DesignStudioViewProps {
  menus: DigitalMenu[];
  selectedMenu: DigitalMenu | null;
  language: AppLanguage;
  planId: PlanId;
  onSelectMenu: (menuId: string) => void;
  onUpdateMenu: (menu: DigitalMenu) => void;
  onUpgradePrompt: () => void;
}

const ACCENT_SWATCHES = ['#B0843B', '#8D542E', '#2D6A4F', '#8C3B3B', '#3E4C63', '#6A4C7D'];
const CANVAS_SWATCHES = ['#FBF7F0', '#FFFFFF', '#F3EFE6', '#141110', '#181E1C'];
const HEADER_SWATCHES = ['#23140D', '#141110', '#1F2925', '#3D261A', '#462626'];

export function DesignStudioView({
  menus,
  selectedMenu,
  language,
  planId,
  onSelectMenu,
  onUpdateMenu,
  onUpgradePrompt,
}: DesignStudioViewProps) {
  const dict = getDict(language);
  const limits = getPlanLimits(planId);
  const [subTab, setSubTab] = useState<'themes' | 'customize' | 'branding'>('themes');
  const [previewDevice, setPreviewDevice] = useState<PreviewDeviceMode>('mobile');
  const menu = selectedMenu ?? menus[0] ?? null;

  if (!menu) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D5C5AD] bg-[#FCF9F4] p-10 text-center text-sm text-[#6C5A4C]">
        {dict.common.noResults}
      </div>
    );
  }

  const design = resolveDesignOptions(menu.designOptions);

  const patchDesign = (partial: Partial<MenuDesignOptions>) => {
    onUpdateMenu({
      ...menu,
      designOptions: {
        ...design,
        ...partial,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleThemePick = (themeId: MenuThemeId) => {
    if (!isThemeUnlocked(planId, themeId)) {
      onUpgradePrompt();
      return;
    }
    const themeCfg = getThemeConfig(themeId);
    onUpdateMenu({
      ...menu,
      themeId,
      customAccent: undefined,
      designOptions: {
        ...design,
        ...themeCfg.recommended,
        customCanvasBg: undefined,
        customSurfaceBg: undefined,
        customHeaderBg: undefined,
        customTextColor: undefined,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCustomBrandColor = (
    key: 'customAccent' | 'customCanvasBg' | 'customSurfaceBg' | 'customHeaderBg' | 'customTextColor',
    hex: string
  ) => {
    if (!limits.customBranding) {
      onUpgradePrompt();
      return;
    }
    if (key === 'customAccent') {
      onUpdateMenu({ ...menu, customAccent: hex, updatedAt: new Date().toISOString() });
    } else {
      patchDesign({ [key]: hex });
    }
  };

  const handleResetAllDesign = () => {
    onUpdateMenu({
      ...menu,
      customAccent: undefined,
      designOptions: { ...DEFAULT_DESIGN_OPTIONS },
      updatedAt: new Date().toISOString(),
    });
  };

  const layoutChoices: Array<{ id: MenuLayoutStyle; label: string; icon: typeof List }> = [
    { id: 'grid', label: dict.design.layoutGrid, icon: LayoutGrid },
    { id: 'showcase', label: dict.design.layoutShowcase, icon: PanelsTopLeft },
    { id: 'list', label: dict.design.layoutList, icon: List },
    { id: 'editorial', label: dict.design.layoutEditorial, icon: AlignJustify },
  ];

  const headerChoices: Array<{ id: MenuHeaderStyle; label: string }> = [
    { id: 'hero', label: dict.design.headerHero },
    { id: 'compact', label: dict.design.headerCompact },
    { id: 'centered_crest', label: dict.design.headerCrest },
  ];

  const cardChoices: Array<{ id: MenuCardStyle; label: string }> = [
    { id: 'bordered', label: dict.design.cardBordered },
    { id: 'elevated', label: dict.design.cardElevated },
    { id: 'minimal', label: dict.design.cardMinimal },
  ];

  const fontChoices: Array<{ id: MenuFontStyle; label: string }> = [
    { id: 'classic', label: dict.design.fontClassic },
    { id: 'modern', label: dict.design.fontModern },
    { id: 'royal', label: dict.design.fontRoyal },
  ];

  const radiusChoices: Array<{ id: MenuCornerRadius; label: string }> = [
    { id: 'sharp', label: dict.design.radiusSharp },
    { id: 'rounded', label: dict.design.radiusRounded },
    { id: 'soft', label: dict.design.radiusSoft },
  ];

  const priceChoices: Array<{ id: MenuPriceStyle; label: string }> = [
    { id: 'inline', label: dict.design.priceInline },
    { id: 'badge', label: dict.design.priceBadge },
    { id: 'accent_end', label: dict.design.priceEnd },
  ];

  const heightChoices: Array<{ id: MenuCoverHeight; label: string }> = [
    { id: 'compact', label: dict.design.heightCompact },
    { id: 'standard', label: dict.design.heightStandard },
    { id: 'tall', label: dict.design.heightTall },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#24160F] sm:text-[24px]">{dict.design.title}</h1>
          <p className="mt-0.5 text-[13px] text-[#6C5A4C]">{dict.design.subtitle}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label={dict.qr.selectMenu}
            value={menu.id}
            onChange={(e) => onSelectMenu(e.target.value)}
            className="w-full max-w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3.5 py-2.5 text-[13px] font-medium text-[#24160F] sm:w-auto sm:min-w-[180px]"
          >
            {menus.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleResetAllDesign}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-[#5A483B] whitespace-nowrap hover:bg-[#F3ECE1] sm:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{dict.design.resetAllDesign}</span>
          </button>
        </div>
      </div>

      {/* 3 Sub-tabs */}
      <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto border-b border-[#E6DCCD] px-1">
        {(['themes', 'customize', 'branding'] as const).map((tab) => {
          const active = subTab === tab;
          const label =
            tab === 'themes'
              ? dict.design.themesTab
              : tab === 'customize'
              ? dict.design.customizeTab
              : dict.design.brandingTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`relative shrink-0 whitespace-nowrap px-3.5 py-3 text-[13px] font-medium transition-colors sm:px-4 sm:text-[13.5px] ${
                active ? 'text-[#24160F]' : 'text-[#7D6A59] hover:text-[#24160F]'
              }`}
            >
              {label}
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-[#B0843B]" />
              )}
            </button>
          );
        })}
      </div>

      <div
        className={`grid grid-cols-1 items-start gap-5 ${
          previewDevice === 'mobile' ? 'xl:grid-cols-[minmax(0,1fr)_320px]' : ''
        }`}
      >
        <div className="min-w-0 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          {subTab === 'themes' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {THEME_LIST.map((theme) => {
                const unlocked = isThemeUnlocked(planId, theme.id);
                const active = menu.themeId === theme.id;
                const tierLabel =
                  theme.minPlan === 'free'
                    ? language === 'ckb'
                      ? 'بێبەرامبەر'
                      : 'Free'
                    : theme.minPlan === 'pro'
                    ? 'Pro'
                    : 'Business';
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleThemePick(theme.id)}
                    className={`overflow-hidden rounded-2xl border-2 text-start transition-all ${
                      active
                        ? 'border-[#B0843B] bg-white shadow-sm'
                        : 'border-[#E6DCCD] bg-white hover:border-[#C9B390]'
                    }`}
                  >
                    <div
                      className="relative flex h-44 w-full flex-col items-center justify-center gap-2 overflow-hidden p-3.5"
                      style={{ background: theme.previewGradient }}
                    >
                      {active && (
                        <span className="absolute end-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#B0843B] text-white shadow">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                      <span className="absolute start-3 top-3 z-10 inline-flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#FAF0DD] backdrop-blur-xs">
                        {!unlocked && <Lock className="h-3 w-3" />}
                        <span>{tierLabel}</span>
                      </span>

                      <div
                        className="mt-4 w-[82%] overflow-hidden rounded-xl border shadow-lg"
                        style={{
                          backgroundColor: theme.canvasBg,
                          borderColor: theme.border,
                        }}
                      >
                        <div
                          className="flex items-center justify-between px-3 py-2"
                          style={{ backgroundColor: theme.headerBg }}
                        >
                          <span className="text-[9.5px] font-semibold text-[#FAF0DD]">
                            {language === 'ckb' ? theme.nameKu : theme.nameEn}
                          </span>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: theme.previewAccentBar }}
                          />
                        </div>

                        {theme.recommended.layoutStyle === 'grid' ? (
                          <div className="grid grid-cols-2 gap-1.5 p-2">
                            {[
                              { title: language === 'ckb' ? 'مۆکای سارد' : 'Iced Mocha', price: '5,000' },
                              { title: language === 'ckb' ? 'کاپوچینۆ' : 'Cappuccino', price: '4,000' },
                            ].map((sample) => (
                              <div
                                key={sample.title}
                                className="overflow-hidden rounded-lg border"
                                style={{
                                  backgroundColor: theme.surfaceBg,
                                  borderColor: theme.border,
                                }}
                              >
                                <div
                                  className="h-6 w-full opacity-85"
                                  style={{ background: theme.previewGradient }}
                                />
                                <div className="p-1.5">
                                  <div
                                    className="truncate text-[8px] font-semibold"
                                    style={{ color: theme.textPrimary }}
                                  >
                                    {sample.title}
                                  </div>
                                  <div
                                    dir="ltr"
                                    className="mt-0.5 inline-block rounded-full px-1.5 py-0.5 font-mono-nums text-[7.5px] font-bold"
                                    style={{
                                      backgroundColor: `${theme.accent}24`,
                                      color: theme.accent,
                                    }}
                                  >
                                    {sample.price}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : theme.recommended.layoutStyle === 'showcase' ? (
                          <div className="p-2">
                            <div
                              className="overflow-hidden rounded-lg border"
                              style={{
                                backgroundColor: theme.surfaceBg,
                                borderColor: theme.border,
                              }}
                            >
                              <div
                                className="h-9 w-full opacity-90"
                                style={{ background: theme.previewGradient }}
                              />
                              <div className="flex items-center justify-between px-2 py-1.5">
                                <span
                                  className="text-[8.5px] font-semibold"
                                  style={{ color: theme.textPrimary }}
                                >
                                  {language === 'ckb' ? 'ستەیکی شاهانە' : 'Signature Grill'}
                                </span>
                                <span
                                  dir="ltr"
                                  className="rounded-full px-1.5 py-0.5 font-mono-nums text-[8px] font-bold"
                                  style={{
                                    backgroundColor: `${theme.accent}24`,
                                    color: theme.accent,
                                  }}
                                >
                                  18,000
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : theme.recommended.layoutStyle === 'editorial' ? (
                          <div className="space-y-1.5 p-2.5">
                            {[
                              { title: language === 'ckb' ? 'ئێسپرێسۆی ئۆریجین' : 'Origin Espresso', price: '3,500' },
                              { title: language === 'ckb' ? 'کرۆسانتی تازە' : 'Butter Croissant', price: '4,000' },
                            ].map((sample) => (
                              <div key={sample.title} className="flex items-center gap-1.5">
                                <span
                                  className="text-[8.5px] font-semibold"
                                  style={{ color: theme.textPrimary }}
                                >
                                  {sample.title}
                                </span>
                                <span
                                  className="flex-1 border-b border-dotted opacity-50"
                                  style={{ borderColor: theme.textSecondary }}
                                />
                                <span
                                  dir="ltr"
                                  className="font-mono-nums text-[8px] font-bold"
                                  style={{ color: theme.accent }}
                                >
                                  {sample.price}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-1.5 p-2.5">
                            <div
                              className="flex items-center justify-between rounded-md border px-2 py-1.5"
                              style={{
                                backgroundColor: theme.surfaceBg,
                                borderColor: theme.border,
                              }}
                            >
                              <span
                                className="text-[9px] font-semibold"
                                style={{ color: theme.textPrimary }}
                              >
                                {language === 'ckb' ? 'ستەیکی شاهانە' : 'Signature Grill'}
                              </span>
                              <span
                                dir="ltr"
                                className="font-mono-nums text-[8.5px] font-bold"
                                style={{ color: theme.accent }}
                              >
                                18,000
                              </span>
                            </div>
                            <div
                              className="flex items-center justify-between rounded-md border px-2 py-1.5"
                              style={{
                                backgroundColor: theme.surfaceBg,
                                borderColor: theme.border,
                              }}
                            >
                              <span
                                className="text-[9px] font-semibold"
                                style={{ color: theme.textPrimary }}
                              >
                                {language === 'ckb' ? 'کاپوچینۆی تایبەت' : 'Artisan Latte'}
                              </span>
                              <span
                                dir="ltr"
                                className="font-mono-nums text-[8.5px] font-bold"
                                style={{ color: theme.accent }}
                              >
                                4,500
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                      <div>
                        <div className="font-serif-luxury text-[15.5px] font-bold text-[#24160F]">
                          {language === 'ckb' ? theme.nameKu : theme.nameEn}
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#7D6A59]">
                          {language === 'ckb' ? theme.descriptionKu : theme.descriptionEn}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[12px] font-semibold ${
                          active ? 'text-[#9B6F29]' : 'text-[#8F7C6B]'
                        }`}
                      >
                        {active ? dict.design.activeTheme : unlocked ? dict.design.applyTheme : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {subTab === 'customize' && (
            <div className="space-y-6">
              {/* 1. Menu Item Layout */}
              <div>
                <h2 className="mb-2.5 text-[14px] font-semibold text-[#24160F]">
                  {dict.design.layoutStyle}
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {layoutChoices.map((choice) => {
                    const Icon = choice.icon;
                    const active = design.layoutStyle === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => patchDesign({ layoutStyle: choice.id })}
                        className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-3 text-start transition-all ${
                          active
                            ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                            : 'border-[#E6DCCD] bg-white text-[#5A483B] hover:border-[#C9B390]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#9B6F29]" />
                        <span className="text-[13px] font-medium">{choice.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Header Style & Cover Height */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <h2 className="mb-2.5 text-[14px] font-semibold text-[#24160F]">
                    {dict.design.headerStyle}
                  </h2>
                  <div className="space-y-2">
                    {headerChoices.map((choice) => {
                      const active = design.headerStyle === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => patchDesign({ headerStyle: choice.id })}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
                            active
                              ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                              : 'border-[#E6DCCD] bg-white text-[#5A483B] hover:bg-[#FAF6F0]'
                          }`}
                        >
                          <span>{choice.label}</span>
                          {active && <Check className="h-4 w-4 text-[#9B6F29]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h2 className="mb-2 text-[14px] font-semibold text-[#24160F]">
                      {dict.design.cardStyle}
                    </h2>
                    <div className="grid grid-cols-3 gap-2">
                      {cardChoices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => patchDesign({ cardStyle: choice.id })}
                          className={`rounded-xl border px-2.5 py-2 text-[12px] font-medium transition-colors ${
                            design.cardStyle === choice.id
                              ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                              : 'border-[#E6DCCD] bg-white text-[#5A483B] hover:bg-[#FAF6F0]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h2 className="mb-2 text-[14px] font-semibold text-[#24160F]">
                      {dict.design.coverHeight}
                    </h2>
                    <div className="grid grid-cols-3 gap-2">
                      {heightChoices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => patchDesign({ coverHeight: choice.id })}
                          className={`rounded-xl border px-2.5 py-2 text-[12px] font-medium transition-colors ${
                            design.coverHeight === choice.id
                              ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                              : 'border-[#E6DCCD] bg-white text-[#5A483B] hover:bg-[#FAF6F0]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Typography, Corner Radius & Price Style */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#EAE0D1] pt-5 md:grid-cols-3">
                <div>
                  <div className="mb-2 text-[13px] font-semibold text-[#24160F]">
                    {dict.design.fontStyle}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {fontChoices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => patchDesign({ fontStyle: choice.id })}
                        className={`rounded-xl border px-3 py-2 text-start text-[12.5px] font-medium ${
                          design.fontStyle === choice.id
                            ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                            : 'border-[#E6DCCD] bg-white text-[#5A483B]'
                        }`}
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-[13px] font-semibold text-[#24160F]">
                    {dict.design.cornerRadius}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {radiusChoices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => patchDesign({ cornerRadius: choice.id })}
                        className={`rounded-xl border px-3 py-2 text-start text-[12.5px] font-medium ${
                          design.cornerRadius === choice.id
                            ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                            : 'border-[#E6DCCD] bg-white text-[#5A483B]'
                        }`}
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-[13px] font-semibold text-[#24160F]">
                    {dict.design.priceStyle}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {priceChoices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => patchDesign({ priceStyle: choice.id })}
                        className={`rounded-xl border px-3 py-2 text-start text-[12.5px] font-medium ${
                          design.priceStyle === choice.id
                            ? 'border-[#B0843B] bg-[#F5ECDE] text-[#24160F]'
                            : 'border-[#E6DCCD] bg-white text-[#5A483B]'
                        }`}
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Element visibility switches */}
              <div className="border-t border-[#EAE0D1] pt-5">
                <h2 className="mb-3 text-[14px] font-semibold text-[#24160F]">
                  {dict.design.visibilityTitle}
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      { key: 'showImages', label: dict.design.showImages, val: design.showImages },
                      {
                        key: 'showDescriptions',
                        label: dict.design.showDescriptions,
                        val: design.showDescriptions,
                      },
                      {
                        key: 'showFeaturedBadge',
                        label: dict.design.showFeatured,
                        val: design.showFeaturedBadge,
                      },
                      {
                        key: 'showContactFooter',
                        label: dict.design.showContact,
                        val: design.showContactFooter,
                      },
                    ] as const
                  ).map((toggle) => (
                    <div
                      key={toggle.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E6DCCD] bg-white px-3.5 py-2.5"
                    >
                      <span className="text-[12.5px] font-medium text-[#3D2B20]">
                        {toggle.label}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={toggle.val}
                        aria-label={toggle.label}
                        onClick={() => patchDesign({ [toggle.key]: !toggle.val })}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          toggle.val ? 'bg-[#B0843B]' : 'bg-[#D5C9BA]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all ${
                            toggle.val ? 'start-5.5' : 'start-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {subTab === 'branding' && (
            <div className="space-y-6">
              {/* Brand Logo Upload */}
              <div>
                <ImageUploadField
                  label={dict.design.logoUrlLabel}
                  value={design.logoUrl ?? ''}
                  language={language}
                  maxDimension={420}
                  preserveTransparency
                  onChange={(next) => patchDesign({ logoUrl: sanitizeImageSource(next) })}
                />
              </div>

              {/* Custom Color Palette */}
              <div className="space-y-4 border-t border-[#EAE0D1] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[14.5px] font-semibold text-[#24160F]">
                    {dict.design.customPaletteTitle}
                  </h2>
                  {!limits.customBranding && (
                    <button
                      type="button"
                      onClick={onUpgradePrompt}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC592] bg-[#FBF1DE] px-3 py-1 text-[12px] font-medium text-[#7A541C]"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      <span>{dict.licensing.activateViaKey}</span>
                    </button>
                  )}
                </div>

                {/* Primary Accent Color */}
                <div className="rounded-xl border border-[#E6DCCD] bg-white p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[#24160F]">
                      {dict.design.customAccent}
                    </span>
                    {menu.customAccent && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMenu({
                            ...menu,
                            customAccent: undefined,
                            updatedAt: new Date().toISOString(),
                          })
                        }
                        className="text-[11.5px] font-medium text-[#9B6F29] hover:underline"
                      >
                        {dict.design.resetAccent}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCustomBrandColor('customAccent', hex)}
                        aria-label={`Accent ${hex}`}
                        className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-105 ${
                          menu.customAccent === hex
                            ? 'border-[#24160F] ring-2 ring-[#B0843B]/40'
                            : 'border-white shadow'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label={dict.design.customAccent}
                      value={menu.customAccent || '#B0843B'}
                      onChange={(e) => handleCustomBrandColor('customAccent', e.target.value)}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-[#D9CBB6] bg-white p-0.5"
                    />
                  </div>
                </div>

                {/* Background, Surface, Header, and Text Color pickers */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E6DCCD] bg-white p-3.5">
                    <div className="mb-2 flex items-center justify-between text-[12.5px] font-medium text-[#24160F]">
                      <span>{dict.design.canvasBgLabel}</span>
                      {design.customCanvasBg && (
                        <button
                          type="button"
                          onClick={() => patchDesign({ customCanvasBg: undefined })}
                          className="text-[11px] text-[#9B6F29]"
                        >
                          {dict.design.resetAccent}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {CANVAS_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Canvas ${hex}`}
                          onClick={() => handleCustomBrandColor('customCanvasBg', hex)}
                          className="h-7 w-7 rounded-full border border-[#D5C5AD]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label={dict.design.canvasBgLabel}
                        value={design.customCanvasBg || '#FBF7F0'}
                        onChange={(e) => handleCustomBrandColor('customCanvasBg', e.target.value)}
                        className="h-7 w-9 cursor-pointer rounded border border-[#D9CBB6]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E6DCCD] bg-white p-3.5">
                    <div className="mb-2 flex items-center justify-between text-[12.5px] font-medium text-[#24160F]">
                      <span>{dict.design.headerBgLabel}</span>
                      {design.customHeaderBg && (
                        <button
                          type="button"
                          onClick={() => patchDesign({ customHeaderBg: undefined })}
                          className="text-[11px] text-[#9B6F29]"
                        >
                          {dict.design.resetAccent}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {HEADER_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Header ${hex}`}
                          onClick={() => handleCustomBrandColor('customHeaderBg', hex)}
                          className="h-7 w-7 rounded-full border border-[#D5C5AD]"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label={dict.design.headerBgLabel}
                        value={design.customHeaderBg || '#23140D'}
                        onChange={(e) => handleCustomBrandColor('customHeaderBg', e.target.value)}
                        className="h-7 w-9 cursor-pointer rounded border border-[#D9CBB6]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E6DCCD] bg-white p-3.5">
                    <span className="text-[12.5px] font-medium text-[#24160F]">
                      {dict.design.surfaceBgLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      {design.customSurfaceBg && (
                        <button
                          type="button"
                          onClick={() => patchDesign({ customSurfaceBg: undefined })}
                          className="text-[11px] text-[#9B6F29]"
                        >
                          {dict.design.resetAccent}
                        </button>
                      )}
                      <input
                        type="color"
                        aria-label={dict.design.surfaceBgLabel}
                        value={design.customSurfaceBg || '#FFFFFF'}
                        onChange={(e) => handleCustomBrandColor('customSurfaceBg', e.target.value)}
                        className="h-8 w-10 cursor-pointer rounded border border-[#D9CBB6]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E6DCCD] bg-white p-3.5">
                    <span className="text-[12.5px] font-medium text-[#24160F]">
                      {dict.design.textColorLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      {design.customTextColor && (
                        <button
                          type="button"
                          onClick={() => patchDesign({ customTextColor: undefined })}
                          className="text-[11px] text-[#9B6F29]"
                        >
                          {dict.design.resetAccent}
                        </button>
                      )}
                      <input
                        type="color"
                        aria-label={dict.design.textColorLabel}
                        value={design.customTextColor || '#24160F'}
                        onChange={(e) => handleCustomBrandColor('customTextColor', e.target.value)}
                        className="h-8 w-10 cursor-pointer rounded border border-[#D9CBB6]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Watermark & Branding Summary */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6DCCD] bg-white p-4">
                <div className="text-[12.5px] text-[#5A483B]">
                  {dict.plans.watermarkFree}:{' '}
                  <strong className={limits.removeWatermark ? 'text-[#2C6B46]' : 'text-[#9C6B16]'}>
                    {limits.removeWatermark ? dict.plans.included : dict.plans.notIncluded}
                  </strong>
                </div>
                {!limits.removeWatermark && (
                  <button
                    type="button"
                    onClick={onUpgradePrompt}
                    className="btn-brass rounded-xl px-4 py-2 text-[12.5px] font-semibold"
                  >
                    {dict.licensing.activateViaKey}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <aside
          className={`w-full rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 ${
            previewDevice === 'mobile' ? 'xl:sticky xl:top-20' : ''
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#5A483B]">{dict.livePreview}</span>
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-[#E6DCCD] bg-white p-1"
              role="group"
              aria-label={dict.livePreview}
            >
              {(
                [
                  { id: 'mobile', label: dict.design.previewMobile, icon: Smartphone },
                  { id: 'tablet', label: dict.design.previewTablet, icon: Tablet },
                  { id: 'desktop', label: dict.design.previewDesktop, icon: Monitor },
                ] as const
              ).map((dev) => {
                const DevIcon = dev.icon;
                const active = previewDevice === dev.id;
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => setPreviewDevice(dev.id)}
                    aria-pressed={active}
                    aria-label={dev.label}
                    title={dev.label}
                    className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-[#21130C] text-[#F4D898]'
                        : 'text-[#6C5A4C] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    <DevIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{dev.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <MobileMenuPreview
            menu={menu}
            compact={previewDevice === 'mobile'}
            previewDevice={previewDevice}
            showWatermark={!limits.removeWatermark}
          />
        </aside>
      </div>
    </div>
  );
}
