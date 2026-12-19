import { useEffect, useState } from 'react';
import {
  CakeSlice,
  ChevronLeft,
  ChevronRight,
  Coffee,
  CupSoda,
  Flame,
  Globe,
  MapPin,
  Phone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { CategoryIconKey, DigitalMenu, MenuLanguage } from '../types';
import { formatPrice } from '../utils/plans';
import { isValidImageSource } from '../utils/imageUpload';
import { getThemeConfig } from '../utils/themes';
import {
  getFontFamilyCss,
  getRadiusPx,
  resolveDesignOptions,
} from '../utils/designOptions';
import {
  getMenuLanguageConfig,
  normalizeMenuLanguage,
  resolveCategoryText,
  resolveEnabledMenuLanguages,
  resolveItemText,
  resolveMenuText,
} from '../utils/menuLanguages';
import { DishVisual } from './DishVisual';

interface MobileMenuPreviewProps {
  menu: DigitalMenu;
  compact?: boolean;
  fullPage?: boolean;
  frameless?: boolean;
  showWatermark?: boolean;
}

const CATEGORY_ICON_MAP: Record<CategoryIconKey, typeof Utensils> = {
  flame: Flame,
  utensils: Utensils,
  coffee: Coffee,
  cake: CakeSlice,
  sparkles: Sparkles,
  cup_soda: CupSoda,
};

export function MobileMenuPreview({
  menu,
  compact = false,
  fullPage = false,
  frameless = false,
  showWatermark = true,
}: MobileMenuPreviewProps) {
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [logoFailed, setLogoFailed] = useState(false);

  const primaryLang = normalizeMenuLanguage(menu.language);
  const enabledLanguages = resolveEnabledMenuLanguages(primaryLang, menu.enabledLanguages);

  const [activeLanguage, setActiveLanguage] = useState<MenuLanguage>(() => {
    if (fullPage && typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(`krd-guest-lang-${menu.id}`);
        if (saved && enabledLanguages.includes(saved as MenuLanguage)) {
          return saved as MenuLanguage;
        }
      } catch {
        // ignore storage errors
      }
    }
    return primaryLang;
  });

  // Sync activeLanguage if owner changes primary or removes a language in editor
  const effectiveLang: MenuLanguage = enabledLanguages.includes(activeLanguage)
    ? activeLanguage
    : primaryLang;

  const handleSelectGuestLanguage = (code: MenuLanguage) => {
    setActiveLanguage(code);
    if (fullPage && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`krd-guest-lang-${menu.id}`, code);
      } catch {
        // ignore storage errors
      }
    }
  };

  const isFull = fullPage || frameless;
  const theme = getThemeConfig(menu.themeId);
  const design = resolveDesignOptions(menu.designOptions);
  const langConfig = getMenuLanguageConfig(effectiveLang);
  const isRtl = langConfig.dir === 'rtl';
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;

  const menuText = resolveMenuText(menu, effectiveLang);

  // Resolved palette combining base theme + custom brand overrides
  const accent = menu.customAccent || theme.accent;
  const canvasBg = design.customCanvasBg || theme.canvasBg;
  const surfaceBg = design.customSurfaceBg || theme.surfaceBg;
  const headerBg = design.customHeaderBg || theme.headerBg;
  const textPrimary = design.customTextColor || theme.textPrimary;
  const textSecondary = theme.textSecondary;

  const radii = getRadiusPx(design.cornerRadius);
  const fonts = getFontFamilyCss(design.fontStyle, isRtl);

  const visibleCategories = menu.categories;
  const activeCatId =
    selectedCatId !== 'all' && !visibleCategories.some((c) => c.id === selectedCatId)
      ? 'all'
      : selectedCatId;

  const filteredItems = menu.items.filter((item) => {
    if (!item.available && fullPage) return false;
    if (activeCatId === 'all') return true;
    return item.categoryId === activeCatId;
  });

  const heroHeightClass = isFull
    ? design.coverHeight === 'compact'
      ? 'h-40 sm:h-44'
      : design.coverHeight === 'tall'
      ? 'h-64 sm:h-72'
      : 'h-52 sm:h-56'
    : design.coverHeight === 'compact'
    ? 'h-24'
    : design.coverHeight === 'tall'
    ? 'h-44'
    : 'h-34';

  const hasCustomLogo = Boolean(isValidImageSource(design.logoUrl) && !logoFailed);

  useEffect(() => {
    setLogoFailed(false);
  }, [design.logoUrl]);

  const venueBadge = (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-black/30 ${
        isFull ? 'h-13 w-13' : 'h-9 w-9'
      }`}
      style={{ color: accent }}
    >
      {hasCustomLogo ? (
        <img
          src={design.logoUrl}
          alt={menu.name}
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : menu.businessType === 'cafe' ? (
        <Coffee className={isFull ? 'h-6 w-6' : 'h-4 w-4'} />
      ) : menu.businessType === 'sweets' ? (
        <CakeSlice className={isFull ? 'h-6 w-6' : 'h-4 w-4'} />
      ) : (
        <Utensils className={isFull ? 'h-6 w-6' : 'h-4 w-4'} />
      )}
    </div>
  );

  const getCardContainerStyle = (): React.CSSProperties => {
    if (design.cardStyle === 'minimal') {
      return {
        backgroundColor: 'transparent',
        borderBottom: `1px solid ${theme.border}`,
        borderRadius: 0,
      };
    }
    if (design.cardStyle === 'elevated') {
      return {
        backgroundColor: surfaceBg,
        borderRadius: radii.card,
        boxShadow: theme.isDark
          ? '0 4px 14px rgba(0,0,0,0.45)'
          : '0 4px 14px rgba(33,19,12,0.08)',
      };
    }
    return {
      backgroundColor: surfaceBg,
      border: `1px solid ${theme.border}`,
      borderRadius: radii.card,
    };
  };

  const renderPrice = (price: number) => {
    const formatted = formatPrice(price, menu.currency);
    if (design.priceStyle === 'badge') {
      return (
        <span
          dir="ltr"
          className={`inline-block font-mono-nums font-semibold tabular-nums ${
            isFull ? 'px-2.5 py-1 text-[13px]' : 'px-2 py-0.5 text-[10px]'
          }`}
          style={{
            backgroundColor: `${accent}20`,
            color: accent,
            borderRadius: radii.chip,
          }}
        >
          {formatted}
        </span>
      );
    }
    return (
      <span
        dir="ltr"
        className={`inline-block font-mono-nums font-bold tabular-nums ${
          isFull ? 'text-[14px]' : 'text-[10.5px]'
        }`}
        style={{ color: accent }}
      >
        {formatted}
      </span>
    );
  };

  const phoneContent = (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`flex flex-col ${
        fullPage
          ? 'min-h-dvh w-full sm:mx-auto sm:min-h-[calc(100dvh-3rem)] sm:max-w-[540px] sm:overflow-hidden sm:rounded-[28px] sm:shadow-2xl'
          : frameless
          ? 'min-h-full w-full'
          : 'h-full w-full overflow-hidden'
      }`}
      style={{
        backgroundColor: canvasBg,
        color: textPrimary,
        fontFamily: fonts.body,
      }}
    >
      {/* Customer Multi-Language Option Switcher */}
      {enabledLanguages.length > 1 && (
        <div
          className={`flex shrink-0 items-center justify-between gap-2 border-b border-white/10 ${
            isFull ? 'px-4 py-2.5' : 'px-3 py-1.5'
          }`}
          style={{ backgroundColor: headerBg }}
        >
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 font-medium text-[#E6D7C3] ${
              isFull ? 'text-[12px]' : 'text-[9.5px]'
            }`}
          >
            <Globe className={isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} style={{ color: accent }} />
            <span className="hidden xs:inline sm:inline">{langConfig.labels.chooseLanguage}</span>
          </span>
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {enabledLanguages.map((code) => {
              const cfg = getMenuLanguageConfig(code);
              const isSelected = effectiveLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectGuestLanguage(code)}
                  aria-pressed={isSelected}
                  className={`shrink-0 whitespace-nowrap font-semibold transition-all ${
                    isFull
                      ? 'min-h-[32px] px-3 py-1 text-[12px]'
                      : 'px-2 py-0.5 text-[9.5px]'
                  }`}
                  style={{
                    borderRadius: radii.chip,
                    backgroundColor: isSelected ? accent : 'rgba(255,255,255,0.1)',
                    color: isSelected ? theme.accentText : '#F7ECDC',
                  }}
                >
                  {cfg.shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Header Style Variants */}
      {design.headerStyle === 'compact' ? (
        <div
          className={`flex shrink-0 items-center ${isFull ? 'gap-3.5 px-4 py-5' : 'gap-3 px-4 py-3.5'}`}
          style={{ backgroundColor: headerBg }}
        >
          {venueBadge}
          <div className="min-w-0 flex-1 text-start">
            <h1
              className={`truncate font-bold text-[#FFF8EC] ${
                isFull ? 'text-[20px] sm:text-[22px]' : 'text-[14.5px]'
              }`}
              style={{ fontFamily: fonts.heading }}
            >
              {menuText.name}
            </h1>
            {menuText.subtitle && (
              <p
                className={`text-[#E6D7C3] ${
                  isFull ? 'mt-0.5 line-clamp-2 text-[13px]' : 'truncate text-[10px]'
                }`}
              >
                {menuText.subtitle}
              </p>
            )}
          </div>
        </div>
      ) : design.headerStyle === 'centered_crest' ? (
        <div
          className={`relative shrink-0 text-center ${isFull ? 'px-4 py-7' : 'px-4 py-5'}`}
          style={{ backgroundColor: headerBg }}
        >
          <div
            className={`mx-auto flex flex-col items-center rounded-2xl border ${
              isFull ? 'px-4 py-5' : 'px-3 py-3'
            }`}
            style={{ borderColor: `${accent}66` }}
          >
            {venueBadge}
            <h1
              className={`font-bold leading-snug text-[#FFF8EC] ${
                isFull ? 'mt-3 text-[21px] sm:text-[23px]' : 'mt-2 text-[15px]'
              }`}
              style={{ fontFamily: fonts.heading }}
            >
              {menuText.name}
            </h1>
            {menuText.subtitle && (
              <p
                className={`text-[#E6D7C3] ${
                  isFull ? 'mt-1 line-clamp-2 text-[13px]' : 'mt-0.5 line-clamp-1 text-[10px]'
                }`}
              >
                {menuText.subtitle}
              </p>
            )}
            <div
              className={`rounded-full ${isFull ? 'mt-3 h-[2px] w-16' : 'mt-2 h-[1.5px] w-12'}`}
              style={{ backgroundColor: accent }}
            />
          </div>
        </div>
      ) : (
        <div
          className={`relative shrink-0 overflow-hidden ${heroHeightClass}`}
          style={{ backgroundColor: headerBg }}
        >
          <DishVisual
            preset={menu.coverPreset}
            alt={menuText.name}
            className="h-full w-full opacity-90"
            iconClassName={isFull ? 'h-16 w-16' : compact ? 'h-9 w-9' : 'h-12 w-12'}
          />
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center text-center ${
              isFull ? 'px-5' : 'px-4'
            }`}
            style={{
              background:
                'linear-gradient(180deg, rgba(16,10,6,0.38) 0%, rgba(16,10,6,0.82) 100%)',
            }}
          >
            <div className={isFull ? 'mb-2.5' : 'mb-1.5'}>{venueBadge}</div>
            <h1
              className={`font-bold leading-snug text-[#FFF8EC] ${
                isFull ? 'text-[22px] sm:text-[24px] line-clamp-2' : 'text-[15px] line-clamp-1'
              }`}
              style={{ fontFamily: fonts.heading }}
            >
              {menuText.name}
            </h1>
            {menuText.subtitle && (
              <p
                className={`text-[#E6D7C3] ${
                  isFull ? 'mt-1 max-w-sm text-[13px] line-clamp-2' : 'mt-0.5 text-[10px] line-clamp-1'
                }`}
              >
                {menuText.subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Category tabs — sticky on full-page customer menu for effortless mobile browsing */}
      <div
        className={`no-scrollbar flex shrink-0 items-center overflow-x-auto border-b ${
          isFull
            ? 'sticky top-0 z-20 gap-2 px-4 py-3 shadow-[0_2px_10px_rgba(0,0,0,0.06)]'
            : 'gap-1.5 px-3 py-2.5'
        }`}
        style={{ borderColor: theme.border, backgroundColor: surfaceBg }}
      >
        <button
          type="button"
          onClick={() => setSelectedCatId('all')}
          className={`shrink-0 whitespace-nowrap font-semibold transition-colors ${
            isFull ? 'min-h-[38px] px-4 py-2 text-[13px]' : 'px-2.5 py-1.5 text-[10px]'
          }`}
          style={{
            borderRadius: radii.chip,
            backgroundColor: activeCatId === 'all' ? accent : theme.chipInactiveBg,
            color: activeCatId === 'all' ? theme.accentText : theme.chipInactiveText,
          }}
        >
          {langConfig.labels.all}
        </button>
        {visibleCategories.map((cat) => {
          const Icon = CATEGORY_ICON_MAP[cat.iconKey] ?? Utensils;
          const active = activeCatId === cat.id;
          const catText = resolveCategoryText(cat, effectiveLang, primaryLang);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCatId(cat.id)}
              className={`flex shrink-0 items-center whitespace-nowrap font-semibold transition-colors ${
                isFull
                  ? 'min-h-[38px] gap-1.5 px-3.5 py-2 text-[13px]'
                  : 'gap-1 px-2.5 py-1.5 text-[10px]'
              }`}
              style={{
                borderRadius: radii.chip,
                backgroundColor: active ? accent : theme.chipInactiveBg,
                color: active ? theme.accentText : theme.chipInactiveText,
              }}
            >
              <Icon className={isFull ? 'h-3.5 w-3.5' : 'h-3 w-3'} />
              <span>{catText.name}</span>
            </button>
          );
        })}
      </div>

      {/* Divider title */}
      <div
        className={`flex shrink-0 items-center gap-3 ${
          isFull ? 'px-4 pt-5 pb-3' : 'px-4 pt-3 pb-2'
        }`}
      >
        <span className="h-px flex-1" style={{ backgroundColor: theme.border }} />
        <span
          className={`font-semibold ${isFull ? 'text-[15px]' : 'text-[11.5px]'}`}
          style={{ color: textPrimary, fontFamily: fonts.heading }}
        >
          {activeCatId === 'all'
            ? langConfig.labels.ourMenu
            : (() => {
                const found = visibleCategories.find((c) => c.id === activeCatId);
                return found
                  ? resolveCategoryText(found, effectiveLang, primaryLang).name
                  : langConfig.labels.ourMenu;
              })()}
        </span>
        <span className="h-px flex-1" style={{ backgroundColor: theme.border }} />
      </div>

      {/* Menu items area supporting List, 2-Column Grid, and Fine-Dining Editorial layouts */}
      <div
        className={`flex-1 ${
          fullPage
            ? 'px-4 pb-8'
            : frameless
            ? 'px-4 pb-6'
            : `overflow-y-auto px-3 pb-4 ${compact ? 'max-h-[268px]' : ''}`
        }`}
      >
        {filteredItems.length === 0 ? (
          <div
            className={`rounded-xl border border-dashed text-center ${
              isFull ? 'p-8 text-[13.5px]' : 'p-5 text-[11px]'
            }`}
            style={{ borderColor: theme.border, color: textSecondary }}
          >
            {langConfig.labels.emptyItems}
          </div>
        ) : design.layoutStyle === 'grid' ? (
          <div className={`grid grid-cols-2 ${isFull ? 'gap-3' : 'gap-2'}`}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <div
                  key={item.id}
                  className={`flex flex-col overflow-hidden transition-opacity ${
                    isFull ? 'p-3' : 'p-2'
                  } ${item.available ? 'opacity-100' : 'opacity-50'}`}
                  style={getCardContainerStyle()}
                >
                  {design.showImages && (
                    <div
                      className={`w-full overflow-hidden ${isFull ? 'mb-2.5 h-32 sm:h-36' : 'mb-1.5 h-16'}`}
                      style={{ borderRadius: radii.media }}
                    >
                      <DishVisual
                        preset={item.imagePreset}
                        imageUrl={item.imageUrl}
                        alt={itemText.name}
                        className="h-full w-full"
                        iconClassName={isFull ? 'h-8 w-8' : 'h-5 w-5'}
                        showSheen={false}
                      />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-1.5">
                    <span
                      className={`font-semibold leading-snug ${
                        isFull ? 'line-clamp-2 text-[14px]' : 'line-clamp-1 text-[10.5px]'
                      }`}
                      style={{ color: textPrimary, fontFamily: fonts.heading }}
                    >
                      {itemText.name}
                    </span>
                    {item.featured && design.showFeaturedBadge && (
                      <Sparkles
                        className={`mt-0.5 shrink-0 ${isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'}`}
                        style={{ color: accent }}
                        aria-label="Featured"
                      />
                    )}
                  </div>
                  {itemText.description && design.showDescriptions && (
                    <p
                      className={`${
                        isFull
                          ? 'mt-1 line-clamp-2 text-[12px] leading-relaxed'
                          : 'mt-0.5 line-clamp-1 text-[9px]'
                      }`}
                      style={{ color: textSecondary }}
                    >
                      {itemText.description}
                    </p>
                  )}
                  <div className={isFull ? 'mt-auto pt-2.5' : 'mt-1.5'}>
                    {renderPrice(item.price)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : design.layoutStyle === 'editorial' ? (
          <div className="divide-y" style={{ borderColor: theme.border }}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <div
                  key={item.id}
                  className={`transition-opacity ${isFull ? 'py-3.5' : 'py-2.5'} ${
                    item.available ? 'opacity-100' : 'opacity-50'
                  }`}
                  style={{ borderColor: theme.border }}
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-bold ${isFull ? 'text-[15px]' : 'shrink-0 text-[11px]'}`}
                      style={{ color: textPrimary, fontFamily: fonts.heading }}
                    >
                      {itemText.name}
                    </span>
                    {item.featured && design.showFeaturedBadge && (
                      <Sparkles
                        className={`shrink-0 self-center ${isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'}`}
                        style={{ color: accent }}
                        aria-label="Featured"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="mx-1 flex-1 border-b border-dotted opacity-55"
                      style={{ borderColor: textSecondary }}
                    />
                    <span className="shrink-0">{renderPrice(item.price)}</span>
                  </div>
                  {itemText.description && design.showDescriptions && (
                    <p
                      className={
                        isFull
                          ? 'mt-1 text-[12.5px] leading-relaxed'
                          : 'mt-0.5 text-[9.5px] leading-snug'
                      }
                      style={{ color: textSecondary }}
                    >
                      {itemText.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className={
              design.cardStyle === 'minimal'
                ? 'space-y-1'
                : isFull
                ? 'space-y-3'
                : 'space-y-2'
            }
          >
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <div
                  key={item.id}
                  className={`flex items-center transition-opacity ${
                    isFull ? 'gap-3.5 p-3.5' : 'gap-2.5 p-2'
                  } ${item.available ? 'opacity-100' : 'opacity-50'}`}
                  style={getCardContainerStyle()}
                >
                  {design.showImages && (
                    <div
                      className={`shrink-0 overflow-hidden ${
                        isFull
                          ? 'h-20 w-20 sm:h-22 sm:w-22'
                          : compact
                          ? 'h-10 w-10'
                          : 'h-12 w-12'
                      }`}
                      style={{ borderRadius: radii.media }}
                    >
                      <DishVisual
                        preset={item.imagePreset}
                        imageUrl={item.imageUrl}
                        alt={itemText.name}
                        className="h-full w-full"
                        iconClassName={isFull ? 'h-7 w-7' : compact ? 'h-4 w-4' : 'h-5 w-5'}
                        showSheen={false}
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-semibold leading-snug ${
                          isFull ? 'text-[15px] line-clamp-2' : 'truncate text-[11px]'
                        }`}
                        style={{ color: textPrimary, fontFamily: fonts.heading }}
                      >
                        {itemText.name}
                      </span>
                      {item.featured && design.showFeaturedBadge && (
                        <Sparkles
                          className={`shrink-0 ${isFull ? 'h-3.5 w-3.5' : 'h-3 w-3'}`}
                          style={{ color: accent }}
                          aria-label="Featured"
                        />
                      )}
                    </div>
                    {itemText.description && design.showDescriptions && (
                      <p
                        className={
                          isFull
                            ? 'mt-1 line-clamp-2 text-[12.5px] leading-relaxed'
                            : 'mt-0.5 line-clamp-1 text-[9.5px]'
                        }
                        style={{ color: textSecondary }}
                      >
                        {itemText.description}
                      </p>
                    )}
                    {design.priceStyle !== 'accent_end' && (
                      <div className={isFull ? 'mt-2' : 'mt-0.5'}>{renderPrice(item.price)}</div>
                    )}
                  </div>
                  {design.priceStyle === 'accent_end' ? (
                    <div className="shrink-0">{renderPrice(item.price)}</div>
                  ) : (
                    !compact &&
                    !isFull && (
                      <div
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: theme.chipInactiveBg,
                          color: textSecondary,
                        }}
                      >
                        <ArrowIcon className="h-3 w-3" />
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Address & phone footer */}
        {design.showContactFooter && (menuText.address || menu.phone) && (
          <div
            className={`border ${
              isFull ? 'mt-6 space-y-2 p-4 text-[13px]' : 'mt-3 space-y-1 p-2.5 text-[10px]'
            }`}
            style={{
              borderColor: theme.border,
              color: textSecondary,
              backgroundColor: surfaceBg,
              borderRadius: radii.card,
            }}
          >
            {menuText.address && (
              <div className="flex items-start gap-2">
                <MapPin
                  className={`mt-0.5 shrink-0 ${isFull ? 'h-4 w-4' : 'h-3 w-3'}`}
                  style={{ color: accent }}
                />
                <span className="leading-relaxed">{menuText.address}</span>
              </div>
            )}
            {menu.phone && (
              <a
                href={`tel:${menu.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 hover:underline"
                dir="ltr"
              >
                <Phone
                  className={`shrink-0 ${isFull ? 'h-4 w-4' : 'h-3 w-3'}`}
                  style={{ color: accent }}
                />
                <span className="font-mono-nums font-medium">{menu.phone}</span>
              </a>
            )}
          </div>
        )}

        {showWatermark && (
          <div
            className={`text-center opacity-75 ${isFull ? 'pt-5 pb-2 text-[11.5px]' : 'pt-2 text-[9px]'}`}
            style={{ color: textSecondary }}
          >
            {langConfig.labels.poweredBy}
          </div>
        )}
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div
        className="min-h-dvh w-full overflow-x-clip sm:px-4 sm:py-6"
        style={{ backgroundColor: theme.isDark ? '#0B0908' : '#EDE5D8' }}
      >
        {phoneContent}
      </div>
    );
  }

  if (frameless) {
    return <div className="min-h-full w-full">{phoneContent}</div>;
  }

  return (
    <div
      className={`mx-auto w-full rounded-[28px] border-[5px] border-[#261810] bg-[#261810] shadow-[0_14px_30px_rgba(33,19,12,0.16)] ${
        compact ? 'max-w-[300px] xl:max-w-[248px]' : 'max-w-[310px] xl:max-w-[268px]'
      }`}
    >
      <div className="mx-auto my-1 h-1.5 w-14 rounded-full bg-[#3E2B20]" />
      <div className="overflow-hidden rounded-[22px]">{phoneContent}</div>
    </div>
  );
}
