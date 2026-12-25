import { useEffect, useMemo, useState } from 'react';
import {
  CakeSlice,
  Coffee,
  CupSoda,
  Flame,
  Globe,
  Heart,
  LayoutGrid,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import type { CategoryIconKey, DigitalMenu, MenuItem, MenuLanguage } from '../types';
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
import { BRAND_LOGO_URL } from './BrandMark';

export type PreviewDeviceMode = 'mobile' | 'tablet' | 'desktop';

interface MobileMenuPreviewProps {
  menu: DigitalMenu;
  compact?: boolean;
  fullPage?: boolean;
  frameless?: boolean;
  showWatermark?: boolean;
  previewDevice?: PreviewDeviceMode;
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
  previewDevice = 'mobile',
}: MobileMenuPreviewProps) {
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [logoFailed, setLogoFailed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [orderCounts, setOrderCounts] = useState<Record<string, number>>({});
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
  const [activeDetailItem, setActiveDetailItem] = useState<MenuItem | null>(null);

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
  const isWidePreview = !isFull && (previewDevice === 'tablet' || previewDevice === 'desktop');
  const theme = getThemeConfig(menu.themeId);
  const design = resolveDesignOptions(menu.designOptions);
  const langConfig = getMenuLanguageConfig(effectiveLang);
  const isRtl = langConfig.dir === 'rtl';

  const menuText = resolveMenuText(menu, effectiveLang);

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

  const favoriteCount = useMemo(
    () => Object.values(favorites).filter(Boolean).length,
    [favorites]
  );

  const orderSummary = useMemo(() => {
    const entries: Array<{ item: MenuItem; qty: number }> = [];
    let totalItems = 0;
    let totalAmount = 0;
    for (const item of menu.items) {
      const qty = orderCounts[item.id] ?? 0;
      if (qty > 0) {
        entries.push({ item, qty });
        totalItems += qty;
        totalAmount += item.price * qty;
      }
    }
    return { entries, totalItems, totalAmount };
  }, [menu.items, orderCounts]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.items.filter((item) => {
      if (!item.available && fullPage) return false;
      if (favoritesOnly && !favorites[item.id]) return false;
      if (activeCatId !== 'all' && item.categoryId !== activeCatId) return false;
      if (q) {
        const text = resolveItemText(item, effectiveLang, primaryLang);
        const hay = `${text.name} ${text.description} ${item.name} ${item.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menu.items, fullPage, favoritesOnly, favorites, activeCatId, searchQuery, effectiveLang, primaryLang]);

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const adjustOrderQty = (itemId: string, delta: number) => {
    setOrderCounts((prev) => {
      const nextQty = Math.max(0, (prev[itemId] ?? 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const heroHeightClass = isFull
    ? design.coverHeight === 'compact'
      ? 'h-48 sm:h-56 lg:h-64'
      : design.coverHeight === 'tall'
      ? 'h-72 sm:h-80 lg:h-96'
      : 'h-60 sm:h-68 lg:h-76'
    : previewDevice === 'desktop'
    ? 'h-48'
    : previewDevice === 'tablet'
    ? 'h-42'
    : design.coverHeight === 'compact'
    ? 'h-28'
    : design.coverHeight === 'tall'
    ? 'h-44'
    : 'h-36';

  const hasCustomLogo = Boolean(isValidImageSource(design.logoUrl) && !logoFailed);

  useEffect(() => {
    setLogoFailed(false);
  }, [design.logoUrl]);

  const VenueEmblemIcon =
    menu.businessType === 'cafe'
      ? Coffee
      : menu.businessType === 'sweets'
      ? CakeSlice
      : Utensils;

  const venueBadge = (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border backdrop-blur-sm ${
        isFull
          ? 'h-14 w-14 sm:h-16 sm:w-16'
          : isWidePreview
          ? 'h-12 w-12'
          : 'h-10 w-10'
      }`}
      style={{
        borderColor: `${accent}70`,
        backgroundColor: 'rgba(16,10,7,0.52)',
        color: accent,
        boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
      }}
    >
      {hasCustomLogo ? (
        <img
          src={design.logoUrl}
          alt={menu.name}
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <VenueEmblemIcon
          className={isFull ? 'h-7 w-7 sm:h-8 sm:w-8' : isWidePreview ? 'h-6 w-6' : 'h-4.5 w-4.5'}
          strokeWidth={1.6}
        />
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
        border: `1px solid ${theme.isDark ? `${accent}24` : theme.border}`,
        borderRadius: radii.card,
        boxShadow: theme.isDark
          ? theme.cardGlow || '0 10px 26px rgba(0,0,0,0.45)'
          : '0 8px 22px rgba(33,19,12,0.08)',
      };
    }
    return {
      backgroundColor: surfaceBg,
      border: `1px solid ${theme.isDark ? `${accent}2E` : theme.border}`,
      borderRadius: radii.card,
      boxShadow: theme.isDark ? '0 6px 18px rgba(0,0,0,0.32)' : '0 2px 8px rgba(33,19,12,0.03)',
    };
  };

  const renderPrice = (price: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const formatted = formatPrice(price, menu.currency);
    const isBadge = design.priceStyle === 'badge';
    const textSize =
      size === 'lg'
        ? 'text-[15px]'
        : size === 'sm'
        ? isFull
          ? 'text-[12px]'
          : 'text-[9.5px]'
        : isFull
        ? 'text-[13px]'
        : 'text-[10px]';

    if (isBadge) {
      return (
        <span
          dir="ltr"
          className={`inline-flex items-center justify-center font-mono-nums font-bold tabular-nums ${textSize} ${
            isFull ? 'px-3 py-1' : 'px-2 py-0.5'
          }`}
          style={{
            backgroundColor: theme.isDark ? `${accent}26` : `${accent}18`,
            border: `1px solid ${accent}45`,
            color: theme.isDark ? '#F6D79A' : accent,
            borderRadius: '9999px',
          }}
        >
          {formatted}
        </span>
      );
    }
    return (
      <span
        dir="ltr"
        className={`inline-block font-mono-nums font-bold tabular-nums ${textSize}`}
        style={{ color: theme.isDark ? '#F3CE84' : accent }}
      >
        {formatted}
      </span>
    );
  };

  const renderFloatingLangBar = () => {
    if (enabledLanguages.length <= 1) return null;
    return (
      <div
        className={`flex items-center justify-between gap-2 ${
          isFull ? 'px-4 pt-3.5 sm:px-6 lg:px-8' : 'px-3 pt-2.5'
        }`}
      >
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md"
          role="group"
          aria-label={langConfig.labels.chooseLanguage}
        >
          {enabledLanguages.map((code) => {
            const cfg = getMenuLanguageConfig(code);
            const isSelected = effectiveLang === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleSelectGuestLanguage(code)}
                aria-pressed={isSelected}
                className={`shrink-0 whitespace-nowrap rounded-full font-semibold transition-all ${
                  isFull
                    ? 'min-h-[30px] px-3.5 py-1 text-[12px]'
                    : 'px-2 py-0.5 text-[9px]'
                }`}
                style={{
                  backgroundColor: isSelected ? accent : 'transparent',
                  color: isSelected ? theme.accentText : '#F7ECDC',
                }}
              >
                {cfg.shortName}
              </button>
            );
          })}
        </div>
        <span
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/45 backdrop-blur-md ${
            isFull ? 'h-9 w-9' : 'h-6 w-6'
          }`}
          style={{ color: accent }}
        >
          <Globe className={isFull ? 'h-4 w-4' : 'h-3 w-3'} />
        </span>
      </div>
    );
  };

  const gridLayoutClasses = isFull
    ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5'
    : previewDevice === 'desktop'
    ? 'grid grid-cols-3 gap-3'
    : previewDevice === 'tablet'
    ? 'grid grid-cols-3 gap-2.5'
    : 'grid grid-cols-2 gap-2';

  const showcaseLayoutClasses = isFull
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5'
    : previewDevice === 'desktop'
    ? 'grid grid-cols-3 gap-3'
    : previewDevice === 'tablet'
    ? 'grid grid-cols-2 gap-2.5'
    : 'grid grid-cols-1 gap-2.5';

  const listLayoutClasses = isFull
    ? 'grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4'
    : previewDevice === 'desktop'
    ? 'grid grid-cols-2 gap-2.5'
    : design.cardStyle === 'minimal'
    ? 'space-y-1'
    : 'space-y-2';

  const editorialLayoutClasses = isFull
    ? 'grid grid-cols-1 gap-x-10 lg:grid-cols-2'
    : previewDevice === 'desktop'
    ? 'grid grid-cols-2 gap-x-6'
    : 'space-y-0';

  const activeCategoryName =
    activeCatId === 'all'
      ? favoritesOnly
        ? langConfig.labels.favorites
        : langConfig.labels.ourMenu
      : (() => {
          const found = visibleCategories.find((c) => c.id === activeCatId);
          return found
            ? resolveCategoryText(found, effectiveLang, primaryLang).name
            : langConfig.labels.ourMenu;
        })();

  const renderOrderAction = (item: MenuItem, itemName: string) => {
    const qty = orderCounts[item.id] ?? 0;
    if (!isFull) {
      return (
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: accent,
            color: theme.accentText,
          }}
        >
          <ShoppingBag className="h-3 w-3" />
        </span>
      );
    }

    return (
      <button
        type="button"
        onClick={() => adjustOrderQty(item.id, 1)}
        aria-label={`${langConfig.labels.addToOrder}: ${itemName}`}
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold transition-transform active:scale-95"
        style={{
          backgroundColor: accent,
          color: theme.accentText,
          boxShadow: theme.isDark ? `0 4px 12px ${accent}40` : '0 2px 8px rgba(0,0,0,0.12)',
        }}
      >
        {qty > 0 ? (
          <span className="font-mono-nums text-[12px] font-bold tabular-nums">{qty}</span>
        ) : (
          <ShoppingBag className="h-4 w-4" strokeWidth={2} />
        )}
      </button>
    );
  };

  const renderFavoriteButton = (itemId: string, itemName: string, overlay = true) => {
    const isFav = Boolean(favorites[itemId]);
    if (!isFull) {
      return overlay ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black/45 text-white/85 backdrop-blur-xs"
        >
          <Heart className="h-2.5 w-2.5" />
        </span>
      ) : null;
    }

    return (
      <button
        type="button"
        onClick={() => toggleFavorite(itemId)}
        aria-pressed={isFav}
        aria-label={`${langConfig.labels.favorites}: ${itemName}`}
        className={
          overlay
            ? 'absolute start-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-transform active:scale-90'
            : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform active:scale-90'
        }
        style={
          !overlay
            ? {
                borderColor: theme.border,
                backgroundColor: isFav ? `${accent}22` : 'transparent',
                color: isFav ? accent : textSecondary,
              }
            : undefined
        }
      >
        <Heart
          className={`h-4 w-4 transition-colors ${isFav ? 'fill-current' : ''}`}
          style={{ color: isFav ? accent : overlay ? '#FFFFFF' : textSecondary }}
        />
      </button>
    );
  };

  const menuCanvas = (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`flex flex-col ${
        fullPage
          ? 'min-h-dvh w-full'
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
      {/* Header Style Variants */}
      {design.headerStyle === 'compact' ? (
        <header
          className="shrink-0 border-b"
          style={{ backgroundColor: headerBg, borderColor: `${accent}26` }}
        >
          <div
            className={`mx-auto flex w-full flex-col gap-2.5 ${
              fullPage ? 'max-w-6xl px-4 py-4 sm:px-6 lg:px-8' : 'px-4 py-3.5'
            }`}
          >
            {enabledLanguages.length > 1 && (
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#E6D7C3]">
                  <Globe className="h-3.5 w-3.5" style={{ color: accent }} />
                  <span>{langConfig.labels.chooseLanguage}</span>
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
                        className="shrink-0 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all"
                        style={{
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
            <div className="flex items-center gap-3.5">
              {venueBadge}
              <div className="min-w-0 flex-1 text-start">
                <h1
                  className={`truncate font-bold text-[#FFF8EC] ${
                    isFull ? 'text-[22px] sm:text-[26px]' : 'text-[15px]'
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
          </div>
        </header>
      ) : design.headerStyle === 'centered_crest' ? (
        <header
          className="relative shrink-0 overflow-hidden"
          style={{ backgroundColor: headerBg }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-25">
            <DishVisual
              preset={menu.coverPreset}
              alt={menuText.name}
              variant="cover"
              businessType={menu.businessType}
              className="h-full w-full"
              showSheen={false}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: theme.heroScrim }}
          />
          <div className={`relative z-10 mx-auto w-full ${fullPage ? 'max-w-6xl' : ''}`}>
            {renderFloatingLangBar()}
            <div className={isFull ? 'px-4 pt-4 pb-8 sm:px-6 lg:px-8' : 'px-3.5 py-4'}>
              <div
                className={`mx-auto flex max-w-2xl flex-col items-center rounded-2xl border text-center backdrop-blur-xs ${
                  isFull ? 'px-6 py-6 sm:py-8' : 'px-3 py-3.5'
                }`}
                style={{
                  borderColor: `${accent}55`,
                  backgroundColor: 'rgba(12,8,6,0.34)',
                }}
              >
                {venueBadge}
                <h1
                  className={`font-bold leading-tight text-[#FFF8EC] ${
                    isFull
                      ? 'mt-3 text-[26px] sm:text-[34px] lg:text-[40px]'
                      : isWidePreview
                      ? 'mt-2 text-[20px]'
                      : 'mt-2 text-[16px]'
                  }`}
                  style={{ fontFamily: fonts.heading }}
                >
                  {menuText.name}
                </h1>
                {menuText.subtitle && (
                  <div className="mt-2 flex items-center justify-center gap-2.5 text-[#EFE0C9]">
                    <span
                      aria-hidden="true"
                      className="h-px w-7 sm:w-10"
                      style={{ backgroundColor: `${accent}88` }}
                    />
                    <p
                      className={
                        isFull
                          ? 'text-[13px] font-medium tracking-wide sm:text-[14.5px]'
                          : 'text-[10px] line-clamp-1'
                      }
                    >
                      {menuText.subtitle}
                    </p>
                    <span
                      aria-hidden="true"
                      className="h-px w-7 sm:w-10"
                      style={{ backgroundColor: `${accent}88` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
      ) : (
        <header
          className={`relative shrink-0 overflow-hidden ${heroHeightClass}`}
          style={{ backgroundColor: headerBg }}
        >
          <DishVisual
            preset={menu.coverPreset}
            alt={menuText.name}
            variant="cover"
            businessType={menu.businessType}
            className="h-full w-full"
            iconClassName={isFull ? 'h-16 w-16' : compact ? 'h-9 w-9' : 'h-12 w-12'}
            showSheen={false}
          />
          <div
            className="absolute inset-0 flex flex-col justify-between"
            style={{ background: theme.heroScrim }}
          >
            <div className={`mx-auto w-full ${fullPage ? 'max-w-6xl' : ''}`}>
              {renderFloatingLangBar()}
            </div>

            <div
              className={`mx-auto flex w-full flex-col items-center justify-center text-center ${
                fullPage
                  ? 'max-w-4xl px-5 pt-2 pb-6 sm:pb-9'
                  : isWidePreview
                  ? 'px-4 pb-5'
                  : 'px-4 pb-4'
              }`}
            >
              <div className={isFull ? 'mb-2.5' : 'mb-1.5'}>{venueBadge}</div>
              <h1
                className={`font-bold leading-tight tracking-tight text-[#FFF8EC] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] ${
                  isFull
                    ? 'text-[28px] sm:text-[36px] lg:text-[44px]'
                    : isWidePreview
                    ? 'text-[22px]'
                    : 'text-[17px] line-clamp-1'
                }`}
                style={{ fontFamily: fonts.heading }}
              >
                {menuText.name}
              </h1>
              {menuText.subtitle && (
                <div className="mt-1.5 flex items-center justify-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-px w-6 sm:w-10"
                    style={{ backgroundColor: `${accent}95` }}
                  />
                  <p
                    className={`font-medium text-[#F1E2CC] drop-shadow-xs ${
                      isFull
                        ? 'text-[13px] sm:text-[15px] line-clamp-2'
                        : 'text-[10px] line-clamp-1'
                    }`}
                  >
                    {menuText.subtitle}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-px w-6 sm:w-10"
                    style={{ backgroundColor: `${accent}95` }}
                  />
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Framed Sticky Category Bar + Guest Search & Favorites */}
      <nav
        aria-label={langConfig.labels.ourMenu}
        className={`shrink-0 ${
          isFull ? 'sticky top-0 z-20 px-3 py-2.5 sm:px-6 lg:px-8' : 'px-2.5 py-2'
        }`}
        style={{
          backgroundColor: theme.isDark ? `${canvasBg}E8` : `${canvasBg}F0`,
          backdropFilter: 'blur(12px)',
        }}
      >
        <div
          className={`mx-auto flex w-full items-center gap-2 border ${
            fullPage ? 'max-w-6xl rounded-2xl p-1.5' : 'rounded-xl p-1'
          }`}
          style={{
            backgroundColor: theme.isDark ? `${surfaceBg}F2` : surfaceBg,
            borderColor: theme.isDark ? `${accent}3D` : theme.border,
            boxShadow: theme.isDark
              ? '0 8px 24px rgba(0,0,0,0.42)'
              : '0 4px 16px rgba(33,19,12,0.06)',
          }}
        >
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedCatId('all');
                setFavoritesOnly(false);
              }}
              aria-pressed={activeCatId === 'all' && !favoritesOnly}
              className={`inline-flex shrink-0 items-center whitespace-nowrap font-semibold transition-all ${
                isFull
                  ? 'min-h-[36px] gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] sm:min-h-[38px] sm:px-4 sm:text-[13px]'
                  : 'gap-1 rounded-lg px-2.5 py-1 text-[9.5px]'
              }`}
              style={{
                backgroundColor:
                  activeCatId === 'all' && !favoritesOnly ? accent : theme.chipInactiveBg,
                color:
                  activeCatId === 'all' && !favoritesOnly
                    ? theme.accentText
                    : theme.chipInactiveText,
              }}
            >
              <LayoutGrid className={isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
              <span>{langConfig.labels.all}</span>
            </button>

            {visibleCategories.map((cat) => {
              const Icon = CATEGORY_ICON_MAP[cat.iconKey] ?? Utensils;
              const active = activeCatId === cat.id && !favoritesOnly;
              const catText = resolveCategoryText(cat, effectiveLang, primaryLang);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCatId(cat.id);
                    setFavoritesOnly(false);
                  }}
                  aria-pressed={active}
                  className={`inline-flex shrink-0 items-center whitespace-nowrap font-semibold transition-all ${
                    isFull
                      ? 'min-h-[36px] gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] sm:min-h-[38px] sm:px-3.5 sm:text-[13px]'
                      : 'gap-1 rounded-lg px-2.5 py-1 text-[9.5px]'
                  }`}
                  style={{
                    backgroundColor: active ? accent : theme.chipInactiveBg,
                    color: active ? theme.accentText : theme.chipInactiveText,
                  }}
                >
                  <Icon className={isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
                  <span>{catText.name}</span>
                </button>
              );
            })}
          </div>

          {isFull && (
            <div
              className="flex shrink-0 items-center gap-1 border-s ps-1.5"
              style={{ borderColor: theme.border }}
            >
              <button
                type="button"
                onClick={() => setFavoritesOnly((prev) => !prev)}
                aria-pressed={favoritesOnly}
                aria-label={langConfig.labels.favorites}
                className="relative flex h-8 w-8 items-center justify-center rounded-xl transition-colors sm:h-9 sm:w-9"
                style={{
                  backgroundColor: favoritesOnly ? accent : theme.chipInactiveBg,
                  color: favoritesOnly ? theme.accentText : theme.chipInactiveText,
                }}
              >
                <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
                {favoriteCount > 0 && !favoritesOnly && (
                  <span
                    className="absolute -end-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono-nums text-[10px] font-bold"
                    style={{ backgroundColor: accent, color: theme.accentText }}
                  >
                    {favoriteCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => {
                    if (prev) setSearchQuery('');
                    return !prev;
                  });
                }}
                aria-expanded={searchOpen}
                aria-label={langConfig.labels.searchPlaceholder}
                className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors sm:h-9 sm:w-9"
                style={{
                  backgroundColor: searchOpen ? accent : theme.chipInactiveBg,
                  color: searchOpen ? theme.accentText : theme.chipInactiveText,
                }}
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        {isFull && searchOpen && (
          <div className={`mx-auto mt-2 w-full ${fullPage ? 'max-w-6xl' : ''}`}>
            <div
              className="flex items-center gap-2 rounded-xl border px-3.5 py-2"
              style={{
                backgroundColor: surfaceBg,
                borderColor: `${accent}55`,
              }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: accent }} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={langConfig.labels.searchPlaceholder}
                aria-label={langConfig.labels.searchPlaceholder}
                className="w-full bg-transparent text-[13.5px] focus:outline-none"
                style={{ color: textPrimary }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={langConfig.labels.clear}
                  className="text-xs opacity-70 hover:opacity-100"
                  style={{ color: textSecondary }}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Menu Body */}
      <main
        className={`mx-auto flex w-full flex-1 flex-col ${
          fullPage
            ? `max-w-6xl px-3.5 sm:px-6 lg:px-8 ${orderSummary.totalItems > 0 ? 'pb-28' : 'pb-12'}`
            : frameless
            ? 'px-4 pb-8'
            : `overflow-y-auto px-3 pb-4 ${compact ? 'max-h-[268px]' : ''}`
        }`}
      >
        <div
          className={`flex shrink-0 flex-col items-center ${
            isFull ? 'pt-4 pb-4 sm:pt-6 sm:pb-5' : 'pt-2.5 pb-2.5'
          }`}
        >
          <span
            aria-hidden="true"
            className="mb-1.5 inline-flex items-center justify-center opacity-80"
            style={{ color: accent }}
          >
            <Sparkles className={isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
          </span>
          <div className="flex w-full items-center gap-3 sm:gap-5">
            <span
              className="h-px flex-1"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}66)`,
              }}
            />
            <h2
              className={`font-bold tracking-wide ${
                isFull ? 'text-[17px] sm:text-[21px]' : 'text-[12px]'
              }`}
              style={{ color: textPrimary, fontFamily: fonts.heading }}
            >
              {activeCategoryName}
            </h2>
            <span
              className="h-px flex-1"
              style={{
                background: `linear-gradient(270deg, transparent, ${accent}66)`,
              }}
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed text-center ${
              isFull ? 'p-10 text-[14px]' : 'p-5 text-[11px]'
            }`}
            style={{ borderColor: theme.border, color: textSecondary }}
          >
            {langConfig.labels.emptyItems}
          </div>
        ) : design.layoutStyle === 'grid' ? (
          <div className={gridLayoutClasses}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <article
                  key={item.id}
                  className={`group flex flex-col overflow-hidden transition-transform duration-200 ${
                    isFull ? 'hover:-translate-y-0.5' : ''
                  } ${item.available ? 'opacity-100' : 'opacity-50'}`}
                  style={getCardContainerStyle()}
                >
                  {design.showImages && (
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      {renderFavoriteButton(item.id, itemText.name, true)}
                      {isFull ? (
                        <button
                          type="button"
                          onClick={() => setActiveDetailItem(item)}
                          aria-label={itemText.name}
                          className="block h-full w-full text-start focus:outline-none"
                        >
                          <DishVisual
                            preset={item.imagePreset}
                            imageUrl={item.imageUrl}
                            alt={itemText.name}
                            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                            iconClassName="h-9 w-9"
                            showSheen
                          />
                        </button>
                      ) : (
                        <DishVisual
                          preset={item.imagePreset}
                          imageUrl={item.imageUrl}
                          alt={itemText.name}
                          className="h-full w-full"
                          iconClassName="h-5 w-5"
                          showSheen={false}
                        />
                      )}
                    </div>
                  )}

                  <div className={`flex flex-1 flex-col ${isFull ? 'p-3 sm:p-3.5' : 'p-2'}`}>
                    <div className="flex items-start justify-between gap-1.5">
                      {isFull ? (
                        <button
                          type="button"
                          onClick={() => setActiveDetailItem(item)}
                          className="min-w-0 flex-1 text-start focus:outline-none"
                        >
                          <h3
                            className="line-clamp-2 text-[14.5px] font-bold leading-snug sm:text-[15.5px]"
                            style={{ color: textPrimary, fontFamily: fonts.heading }}
                          >
                            {itemText.name}
                          </h3>
                        </button>
                      ) : (
                        <h3
                          className="line-clamp-1 min-w-0 flex-1 text-[10.5px] font-bold leading-snug"
                          style={{ color: textPrimary, fontFamily: fonts.heading }}
                        >
                          {itemText.name}
                        </h3>
                      )}
                      {item.featured && design.showFeaturedBadge && (
                        <Sparkles
                          className={`mt-0.5 shrink-0 ${isFull ? 'h-4 w-4' : 'h-2.5 w-2.5'}`}
                          style={{ color: accent }}
                          aria-label={langConfig.labels.featuredTag}
                        />
                      )}
                    </div>

                    {itemText.description && design.showDescriptions && (
                      <p
                        className={
                          isFull
                            ? 'mt-1 line-clamp-2 text-[12px] leading-relaxed'
                            : 'mt-0.5 line-clamp-1 text-[8.5px]'
                        }
                        style={{ color: textSecondary }}
                      >
                        {itemText.description}
                      </p>
                    )}

                    <div
                      className={`mt-auto flex items-center justify-between gap-2 ${
                        isFull ? 'pt-3' : 'pt-2'
                      }`}
                    >
                      {renderPrice(item.price, isFull ? 'md' : 'sm')}
                      {renderOrderAction(item, itemText.name)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : design.layoutStyle === 'showcase' ? (
          <div className={showcaseLayoutClasses}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <article
                  key={item.id}
                  className={`group relative flex flex-col overflow-hidden transition-transform duration-200 ${
                    isFull ? 'hover:-translate-y-0.5' : ''
                  } ${item.available ? 'opacity-100' : 'opacity-50'}`}
                  style={getCardContainerStyle()}
                >
                  <div
                    className={`relative w-full overflow-hidden ${
                      isFull ? 'aspect-[16/10]' : 'aspect-[16/9]'
                    }`}
                  >
                    {renderFavoriteButton(item.id, itemText.name, true)}
                    {item.featured && design.showFeaturedBadge && (
                      <span
                        className={`pointer-events-none absolute end-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold backdrop-blur-md ${
                          isFull ? 'text-[11px]' : 'text-[8px]'
                        }`}
                        style={{
                          backgroundColor: `${accent}E6`,
                          color: theme.accentText,
                        }}
                      >
                        <Sparkles className={isFull ? 'h-3 w-3' : 'h-2.5 w-2.5'} />
                        <span>{langConfig.labels.featuredTag}</span>
                      </span>
                    )}
                    {isFull ? (
                      <button
                        type="button"
                        onClick={() => setActiveDetailItem(item)}
                        aria-label={itemText.name}
                        className="block h-full w-full text-start"
                      >
                        <DishVisual
                          preset={item.imagePreset}
                          imageUrl={item.imageUrl}
                          alt={itemText.name}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                          iconClassName="h-11 w-11"
                          showSheen
                        />
                      </button>
                    ) : (
                      <DishVisual
                        preset={item.imagePreset}
                        imageUrl={item.imageUrl}
                        alt={itemText.name}
                        className="h-full w-full"
                        iconClassName="h-7 w-7"
                        showSheen
                      />
                    )}
                  </div>

                  <div className={`flex flex-1 flex-col ${isFull ? 'p-4' : 'p-2.5'}`}>
                    <div className="flex items-start justify-between gap-2">
                      {isFull ? (
                        <button
                          type="button"
                          onClick={() => setActiveDetailItem(item)}
                          className="min-w-0 flex-1 text-start"
                        >
                          <h3
                            className="text-[16.5px] font-bold leading-snug"
                            style={{ color: textPrimary, fontFamily: fonts.heading }}
                          >
                            {itemText.name}
                          </h3>
                        </button>
                      ) : (
                        <h3
                          className="truncate text-[11.5px] font-bold"
                          style={{ color: textPrimary, fontFamily: fonts.heading }}
                        >
                          {itemText.name}
                        </h3>
                      )}
                    </div>
                    {itemText.description && design.showDescriptions && (
                      <p
                        className={
                          isFull
                            ? 'mt-1.5 line-clamp-2 text-[13px] leading-relaxed'
                            : 'mt-0.5 line-clamp-1 text-[9px]'
                        }
                        style={{ color: textSecondary }}
                      >
                        {itemText.description}
                      </p>
                    )}
                    <div
                      className={`mt-auto flex items-center justify-between gap-2 border-t ${
                        isFull ? 'mt-3.5 pt-3' : 'mt-2 pt-2'
                      }`}
                      style={{ borderColor: theme.border }}
                    >
                      {renderPrice(item.price, isFull ? 'lg' : 'sm')}
                      {renderOrderAction(item, itemText.name)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : design.layoutStyle === 'editorial' ? (
          <div className={editorialLayoutClasses}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <article
                  key={item.id}
                  className={`border-b transition-opacity ${isFull ? 'py-4' : 'py-2.5'} ${
                    item.available ? 'opacity-100' : 'opacity-50'
                  }`}
                  style={{ borderColor: theme.border }}
                >
                  <div className="flex items-center gap-2.5">
                    {isFull ? (
                      <button
                        type="button"
                        onClick={() => setActiveDetailItem(item)}
                        className="text-start font-bold hover:underline"
                        style={{
                          color: textPrimary,
                          fontFamily: fonts.heading,
                          fontSize: '15.5px',
                        }}
                      >
                        {itemText.name}
                      </button>
                    ) : (
                      <span
                        className="shrink-0 text-[11px] font-bold"
                        style={{ color: textPrimary, fontFamily: fonts.heading }}
                      >
                        {itemText.name}
                      </span>
                    )}
                    {item.featured && design.showFeaturedBadge && (
                      <Sparkles
                        className={`shrink-0 ${isFull ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'}`}
                        style={{ color: accent }}
                        aria-label={langConfig.labels.featuredTag}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="mx-1 flex-1 border-b border-dotted opacity-55"
                      style={{ borderColor: textSecondary }}
                    />
                    <span className="shrink-0">{renderPrice(item.price, isFull ? 'md' : 'sm')}</span>
                    {isFull && (
                      <button
                        type="button"
                        onClick={() => adjustOrderQty(item.id, 1)}
                        aria-label={`${langConfig.labels.addToOrder}: ${itemText.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-transform active:scale-95"
                        style={{
                          backgroundColor: (orderCounts[item.id] ?? 0) > 0 ? accent : `${accent}22`,
                          color: (orderCounts[item.id] ?? 0) > 0 ? theme.accentText : accent,
                        }}
                      >
                        {(orderCounts[item.id] ?? 0) > 0 ? (
                          <span className="font-mono-nums">{orderCounts[item.id]}</span>
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  {itemText.description && design.showDescriptions && (
                    <p
                      className={
                        isFull
                          ? 'mt-1.5 text-[12.5px] leading-relaxed'
                          : 'mt-0.5 text-[9.5px] leading-snug'
                      }
                      style={{ color: textSecondary }}
                    >
                      {itemText.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className={listLayoutClasses}>
            {filteredItems.map((item) => {
              const itemText = resolveItemText(item, effectiveLang, primaryLang);
              return (
                <article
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
                          ? 'h-22 w-22 sm:h-24 sm:w-24'
                          : compact
                          ? 'h-11 w-11'
                          : 'h-13 w-13'
                      }`}
                      style={{ borderRadius: radii.media }}
                    >
                      {isFull ? (
                        <button
                          type="button"
                          onClick={() => setActiveDetailItem(item)}
                          aria-label={itemText.name}
                          className="block h-full w-full"
                        >
                          <DishVisual
                            preset={item.imagePreset}
                            imageUrl={item.imageUrl}
                            alt={itemText.name}
                            className="h-full w-full"
                            iconClassName="h-7 w-7"
                            showSheen={false}
                          />
                        </button>
                      ) : (
                        <DishVisual
                          preset={item.imagePreset}
                          imageUrl={item.imageUrl}
                          alt={itemText.name}
                          className="h-full w-full"
                          iconClassName={compact ? 'h-4 w-4' : 'h-5 w-5'}
                          showSheen={false}
                        />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {isFull ? (
                        <button
                          type="button"
                          onClick={() => setActiveDetailItem(item)}
                          className="min-w-0 text-start"
                        >
                          <h3
                            className="line-clamp-2 text-[15.5px] font-bold leading-snug"
                            style={{ color: textPrimary, fontFamily: fonts.heading }}
                          >
                            {itemText.name}
                          </h3>
                        </button>
                      ) : (
                        <h3
                          className="truncate text-[11px] font-bold leading-snug"
                          style={{ color: textPrimary, fontFamily: fonts.heading }}
                        >
                          {itemText.name}
                        </h3>
                      )}
                      {item.featured && design.showFeaturedBadge && (
                        <Sparkles
                          className={`shrink-0 ${isFull ? 'h-3.5 w-3.5' : 'h-3 w-3'}`}
                          style={{ color: accent }}
                          aria-label={langConfig.labels.featuredTag}
                        />
                      )}
                    </div>
                    {itemText.description && design.showDescriptions && (
                      <p
                        className={
                          isFull
                            ? 'mt-1 line-clamp-2 text-[12.5px] leading-relaxed'
                            : 'mt-0.5 line-clamp-1 text-[9px]'
                        }
                        style={{ color: textSecondary }}
                      >
                        {itemText.description}
                      </p>
                    )}
                    {design.priceStyle !== 'accent_end' && (
                      <div className={isFull ? 'mt-2' : 'mt-1'}>
                        {renderPrice(item.price, isFull ? 'md' : 'sm')}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-between gap-2">
                    {design.priceStyle === 'accent_end' && (
                      <div>{renderPrice(item.price, isFull ? 'md' : 'sm')}</div>
                    )}
                    {isFull && (
                      <div className="flex items-center gap-1.5">
                        {renderFavoriteButton(item.id, itemText.name, false)}
                        {renderOrderAction(item, itemText.name)}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {design.showContactFooter && (menuText.address || menu.phone) && (
          <div
            className={`border ${
              isFull
                ? 'mt-8 flex flex-col gap-2.5 p-4 text-[13.5px] sm:flex-row sm:items-center sm:justify-between sm:px-6'
                : 'mt-3 space-y-1 p-2.5 text-[10px]'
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
                className="inline-flex shrink-0 items-center gap-2 font-medium hover:underline"
                dir="ltr"
                style={{ color: textPrimary }}
              >
                <Phone
                  className={`shrink-0 ${isFull ? 'h-4 w-4' : 'h-3 w-3'}`}
                  style={{ color: accent }}
                />
                <span className="font-mono-nums">{menu.phone}</span>
              </a>
            )}
          </div>
        )}

        {showWatermark && (
          <footer
            className={`flex items-center justify-center gap-2.5 opacity-85 ${
              isFull ? 'pt-7 pb-3 text-[12px]' : 'pt-3 text-[9px]'
            }`}
            style={{ color: textSecondary }}
          >
            <span
              aria-hidden="true"
              className="h-px w-8 sm:w-10"
              style={{ backgroundColor: `${accent}44` }}
            />
            <span className="inline-flex items-center gap-1.5">
              <img
                src={BRAND_LOGO_URL}
                alt="MENOVA"
                className={`shrink-0 rounded-full border object-cover ${
                  isFull ? 'h-5 w-5' : 'h-3.5 w-3.5'
                }`}
                style={{ borderColor: `${accent}88`, backgroundColor: '#140A05' }}
              />
              <span>{langConfig.labels.poweredBy}</span>
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 sm:w-10"
              style={{ backgroundColor: `${accent}44` }}
            />
          </footer>
        )}
      </main>

      {isFull && orderSummary.totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-4">
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              onClick={() => setOrderDrawerOpen(true)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 font-semibold shadow-2xl transition-transform active:scale-[0.99]"
              style={{
                backgroundColor: accent,
                color: theme.accentText,
              }}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className="flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 font-mono-nums text-[12.5px] font-bold"
                  style={{ backgroundColor: 'rgba(0,0,0,0.18)' }}
                >
                  {orderSummary.totalItems}
                </span>
                <span className="text-[14.5px]">{langConfig.labels.myOrder}</span>
              </span>
              <span dir="ltr" className="font-mono-nums text-[15px] font-bold tabular-nums">
                {formatPrice(orderSummary.totalAmount, menu.currency)}
              </span>
            </button>
          </div>
        </div>
      )}

      {isFull && activeDetailItem && (() => {
        const detailText = resolveItemText(activeDetailItem, effectiveLang, primaryLang);
        const detailQty = orderCounts[activeDetailItem.id] ?? 0;
        return (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={detailText.name}
          >
            <div
              className="relative w-full max-w-lg overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl"
              style={{
                backgroundColor: surfaceBg,
                borderColor: `${accent}40`,
                color: textPrimary,
              }}
            >
              <button
                type="button"
                onClick={() => setActiveDetailItem(null)}
                aria-label={langConfig.labels.close}
                className="absolute end-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md"
              >
                <X className="h-4.5 w-4.5" />
              </button>
              <div className="aspect-[16/10] w-full overflow-hidden">
                <DishVisual
                  preset={activeDetailItem.imagePreset}
                  imageUrl={activeDetailItem.imageUrl}
                  alt={detailText.name}
                  className="h-full w-full"
                  iconClassName="h-14 w-14"
                  showSheen
                />
              </div>
              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3
                      className="text-[20px] font-bold leading-snug"
                      style={{ fontFamily: fonts.heading }}
                    >
                      {detailText.name}
                    </h3>
                    {activeDetailItem.featured && (
                      <span
                        className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold"
                        style={{ color: accent }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{langConfig.labels.featuredTag}</span>
                      </span>
                    )}
                  </div>
                  {renderPrice(activeDetailItem.price, 'lg')}
                </div>
                {detailText.description && (
                  <p className="text-[13.5px] leading-relaxed" style={{ color: textSecondary }}>
                    {detailText.description}
                  </p>
                )}
                <div className="flex items-center gap-2.5 pt-1">
                  {detailQty > 0 ? (
                    <div
                      className="flex flex-1 items-center justify-between rounded-xl border px-3 py-2"
                      style={{ borderColor: `${accent}55`, backgroundColor: canvasBg }}
                    >
                      <button
                        type="button"
                        onClick={() => adjustOrderQty(activeDetailItem.id, -1)}
                        aria-label="-"
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${accent}24`, color: accent }}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-mono-nums text-[15px] font-bold tabular-nums">
                        {detailQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustOrderQty(activeDetailItem.id, 1)}
                        aria-label="+"
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: accent, color: theme.accentText }}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => adjustOrderQty(activeDetailItem.id, 1)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-bold transition-transform active:scale-[0.99]"
                      style={{ backgroundColor: accent, color: theme.accentText }}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{langConfig.labels.addToOrder}</span>
                    </button>
                  )}
                  {renderFavoriteButton(activeDetailItem.id, detailText.name, false)}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {isFull && orderDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={langConfig.labels.myOrder}
        >
          <div
            className="flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl"
            style={{
              backgroundColor: surfaceBg,
              borderColor: `${accent}45`,
              color: textPrimary,
            }}
          >
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderColor: theme.border }}
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" style={{ color: accent }} />
                <h3 className="text-[17px] font-bold" style={{ fontFamily: fonts.heading }}>
                  {langConfig.labels.myOrder}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {orderSummary.entries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrderCounts({});
                      setOrderDrawerOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium opacity-80 hover:opacity-100"
                    style={{ color: textSecondary }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{langConfig.labels.clear}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOrderDrawerOpen(false)}
                  aria-label={langConfig.labels.close}
                  className="flex h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: theme.chipInactiveBg, color: textPrimary }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
              {orderSummary.entries.map(({ item, qty }) => {
                const text = resolveItemText(item, effectiveLang, primaryLang);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border p-3"
                    style={{ borderColor: theme.border, backgroundColor: canvasBg }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold">{text.name}</div>
                      <div
                        dir="ltr"
                        className="mt-0.5 inline-block font-mono-nums text-[12.5px] font-bold tabular-nums"
                        style={{ color: accent }}
                      >
                        {formatPrice(item.price * qty, menu.currency)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustOrderQty(item.id, -1)}
                        aria-label={`- ${text.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: theme.chipInactiveBg, color: textPrimary }}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[20px] text-center font-mono-nums text-[13.5px] font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustOrderQty(item.id, 1)}
                        aria-label={`+ ${text.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: accent, color: theme.accentText }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <p
                className="rounded-xl border border-dashed p-3 text-center text-[12px] leading-relaxed"
                style={{ borderColor: theme.border, color: textSecondary }}
              >
                {langConfig.labels.showWaiterNote}
              </p>
            </div>

            <div
              className="flex items-center justify-between border-t px-5 py-4"
              style={{ borderColor: theme.border }}
            >
              <span className="text-[14px] font-semibold" style={{ color: textSecondary }}>
                {langConfig.labels.total}
              </span>
              <span
                dir="ltr"
                className="font-mono-nums text-[18px] font-bold tabular-nums"
                style={{ color: accent }}
              >
                {formatPrice(orderSummary.totalAmount, menu.currency)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div
        className="min-h-dvh w-full overflow-x-clip"
        style={{ backgroundColor: canvasBg }}
      >
        {menuCanvas}
      </div>
    );
  }

  if (frameless) {
    return <div className="min-h-full w-full">{menuCanvas}</div>;
  }

  if (previewDevice === 'desktop') {
    return (
      <div className="mx-auto w-full overflow-hidden rounded-2xl border-[4px] border-[#261810] bg-[#261810] shadow-[0_14px_30px_rgba(33,19,12,0.16)]">
        <div className="flex items-center gap-1.5 px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-[#C97160]" />
          <span className="h-2 w-2 rounded-full bg-[#DFAF5A]" />
          <span className="h-2 w-2 rounded-full bg-[#5A9A6E]" />
          <span className="ms-2 truncate font-mono-nums text-[10px] text-[#B9A896]">
            {menu.slug}
          </span>
        </div>
        <div className="max-h-[540px] overflow-y-auto rounded-b-xl">{menuCanvas}</div>
      </div>
    );
  }

  if (previewDevice === 'tablet') {
    return (
      <div className="mx-auto w-full max-w-[560px] overflow-hidden rounded-[22px] border-[5px] border-[#261810] bg-[#261810] shadow-[0_14px_30px_rgba(33,19,12,0.16)]">
        <div className="mx-auto my-1 h-1 w-12 rounded-full bg-[#3E2B20]" />
        <div className="max-h-[540px] overflow-y-auto rounded-[16px]">{menuCanvas}</div>
      </div>
    );
  }

  return (
    <div
      className={`mx-auto w-full rounded-[28px] border-[5px] border-[#261810] bg-[#261810] shadow-[0_14px_30px_rgba(33,19,12,0.16)] ${
        compact ? 'max-w-[300px] xl:max-w-[248px]' : 'max-w-[310px] xl:max-w-[274px]'
      }`}
    >
      <div className="mx-auto my-1 h-1.5 w-14 rounded-full bg-[#3E2B20]" />
      <div className="overflow-hidden rounded-[22px]">{menuCanvas}</div>
    </div>
  );
}
