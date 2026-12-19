import { useEffect, useState } from 'react';
import {
  CakeSlice,
  ChevronLeft,
  ChevronRight,
  Coffee,
  CupSoda,
  Flame,
  MapPin,
  Phone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { CategoryIconKey, DigitalMenu } from '../types';
import { formatPrice } from '../utils/plans';
import { isValidImageSource } from '../utils/imageUpload';
import { getThemeConfig } from '../utils/themes';
import {
  getFontFamilyCss,
  getRadiusPx,
  resolveDesignOptions,
} from '../utils/designOptions';
import { getDict } from '../utils/i18n';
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

  const theme = getThemeConfig(menu.themeId);
  const design = resolveDesignOptions(menu.designOptions);
  const dict = getDict(menu.language);
  const isRtl = menu.language === 'ckb';
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;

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

  const heroHeightClass =
    design.coverHeight === 'compact'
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
      className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-black/30"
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
        <Coffee className="h-4 w-4" />
      ) : menu.businessType === 'sweets' ? (
        <CakeSlice className="h-4 w-4" />
      ) : (
        <Utensils className="h-4 w-4" />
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
          className="inline-block px-2 py-0.5 font-mono-nums text-[10px] font-semibold tabular-nums"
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
        className="inline-block font-mono-nums text-[10.5px] font-semibold tabular-nums"
        style={{ color: accent }}
      >
        {formatted}
      </span>
    );
  };

  const phoneContent = (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`flex flex-col overflow-hidden ${
        fullPage ? 'mx-auto min-h-screen w-full max-w-md shadow-xl' : 'h-full w-full'
      }`}
      style={{
        backgroundColor: canvasBg,
        color: textPrimary,
        fontFamily: fonts.body,
      }}
    >
      {/* Header Style Variants */}
      {design.headerStyle === 'compact' ? (
        <div
          className="flex shrink-0 items-center gap-3 px-4 py-3.5"
          style={{ backgroundColor: headerBg }}
        >
          {venueBadge}
          <div className="min-w-0 flex-1 text-start">
            <div
              className="truncate text-[14.5px] font-bold text-[#FFF8EC]"
              style={{ fontFamily: fonts.heading }}
            >
              {menu.name}
            </div>
            {menu.subtitle && (
              <div className="truncate text-[10px] text-[#E6D7C3]">{menu.subtitle}</div>
            )}
          </div>
        </div>
      ) : design.headerStyle === 'centered_crest' ? (
        <div
          className="relative shrink-0 px-4 py-5 text-center"
          style={{ backgroundColor: headerBg }}
        >
          <div
            className="mx-auto flex flex-col items-center rounded-xl border px-3 py-3"
            style={{ borderColor: `${accent}66` }}
          >
            {venueBadge}
            <div
              className="mt-2 text-[15px] font-bold leading-snug text-[#FFF8EC]"
              style={{ fontFamily: fonts.heading }}
            >
              {menu.name}
            </div>
            {menu.subtitle && (
              <div className="mt-0.5 text-[10px] text-[#E6D7C3] line-clamp-1">
                {menu.subtitle}
              </div>
            )}
            <div
              className="mt-2 h-[1.5px] w-12 rounded-full"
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
            alt={menu.name}
            className="h-full w-full opacity-90"
            iconClassName={compact ? 'h-9 w-9' : 'h-12 w-12'}
          />
          <div
            className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,10,6,0.42) 0%, rgba(16,10,6,0.80) 100%)',
            }}
          >
            <div className="mb-1.5">{venueBadge}</div>
            <div
              className="text-[15px] font-bold leading-snug text-[#FFF8EC] line-clamp-1"
              style={{ fontFamily: fonts.heading }}
            >
              {menu.name}
            </div>
            {menu.subtitle && (
              <div className="mt-0.5 text-[10px] text-[#E6D7C3] line-clamp-1">
                {menu.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div
        className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b px-3 py-2.5"
        style={{ borderColor: theme.border, backgroundColor: surfaceBg }}
      >
        <button
          type="button"
          onClick={() => setSelectedCatId('all')}
          className="shrink-0 whitespace-nowrap px-2.5 py-1.5 text-[10px] font-semibold transition-colors"
          style={{
            borderRadius: radii.chip,
            backgroundColor: activeCatId === 'all' ? accent : theme.chipInactiveBg,
            color: activeCatId === 'all' ? theme.accentText : theme.chipInactiveText,
          }}
        >
          {dict.common.all}
        </button>
        {visibleCategories.map((cat) => {
          const Icon = CATEGORY_ICON_MAP[cat.iconKey] ?? Utensils;
          const active = activeCatId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCatId(cat.id)}
              className="flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-1.5 text-[10px] font-semibold transition-colors"
              style={{
                borderRadius: radii.chip,
                backgroundColor: active ? accent : theme.chipInactiveBg,
                color: active ? theme.accentText : theme.chipInactiveText,
              }}
            >
              <Icon className="h-3 w-3" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Divider title */}
      <div className="flex shrink-0 items-center gap-2.5 px-4 pt-3 pb-2">
        <span className="h-px flex-1" style={{ backgroundColor: theme.border }} />
        <span
          className="text-[11.5px] font-semibold"
          style={{ color: textPrimary, fontFamily: fonts.heading }}
        >
          {activeCatId === 'all'
            ? dict.common.ourMenu
            : visibleCategories.find((c) => c.id === activeCatId)?.name ?? dict.common.ourMenu}
        </span>
        <span className="h-px flex-1" style={{ backgroundColor: theme.border }} />
      </div>

      {/* Menu items area supporting List, 2-Column Grid, and Fine-Dining Editorial layouts */}
      <div className={`flex-1 overflow-y-auto px-3 pb-4 ${compact ? 'max-h-[268px]' : ''}`}>
        {filteredItems.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-5 text-center text-[11px]"
            style={{ borderColor: theme.border, color: textSecondary }}
          >
            {dict.editor.emptyItems}
          </div>
        ) : design.layoutStyle === 'grid' ? (
          <div className="grid grid-cols-2 gap-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col overflow-hidden p-2 transition-opacity ${
                  item.available ? 'opacity-100' : 'opacity-50'
                }`}
                style={getCardContainerStyle()}
              >
                {design.showImages && (
                  <div
                    className="mb-1.5 h-16 w-full overflow-hidden"
                    style={{ borderRadius: radii.media }}
                  >
                    <DishVisual
                      preset={item.imagePreset}
                      imageUrl={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full"
                      iconClassName="h-5 w-5"
                      showSheen={false}
                    />
                  </div>
                )}
                <div className="flex items-start justify-between gap-1">
                  <span
                    className="line-clamp-1 text-[10.5px] font-semibold"
                    style={{ color: textPrimary, fontFamily: fonts.heading }}
                  >
                    {item.name}
                  </span>
                  {item.featured && design.showFeaturedBadge && (
                    <Sparkles
                      className="mt-0.5 h-2.5 w-2.5 shrink-0"
                      style={{ color: accent }}
                      aria-label="Featured"
                    />
                  )}
                </div>
                {item.description && design.showDescriptions && (
                  <p
                    className="mt-0.5 line-clamp-1 text-[9px]"
                    style={{ color: textSecondary }}
                  >
                    {item.description}
                  </p>
                )}
                <div className="mt-1.5">{renderPrice(item.price)}</div>
              </div>
            ))}
          </div>
        ) : design.layoutStyle === 'editorial' ? (
          <div className="divide-y" style={{ borderColor: theme.border }}>
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`py-2.5 transition-opacity ${item.available ? 'opacity-100' : 'opacity-50'}`}
                style={{ borderColor: theme.border }}
              >
                <div className="flex items-baseline gap-1.5">
                  <span
                    className="shrink-0 text-[11px] font-bold"
                    style={{ color: textPrimary, fontFamily: fonts.heading }}
                  >
                    {item.name}
                  </span>
                  {item.featured && design.showFeaturedBadge && (
                    <Sparkles
                      className="h-2.5 w-2.5 shrink-0 self-center"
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
                {item.description && design.showDescriptions && (
                  <p className="mt-0.5 text-[9.5px] leading-snug" style={{ color: textSecondary }}>
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className={design.cardStyle === 'minimal' ? 'space-y-0.5' : 'space-y-2'}>
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center gap-2.5 p-2 transition-opacity ${
                  item.available ? 'opacity-100' : 'opacity-50'
                }`}
                style={getCardContainerStyle()}
              >
                {design.showImages && (
                  <div
                    className={`${compact ? 'h-10 w-10' : 'h-12 w-12'} shrink-0 overflow-hidden`}
                    style={{ borderRadius: radii.media }}
                  >
                    <DishVisual
                      preset={item.imagePreset}
                      imageUrl={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full"
                      iconClassName={compact ? 'h-4 w-4' : 'h-5 w-5'}
                      showSheen={false}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span
                      className="truncate text-[11px] font-semibold"
                      style={{ color: textPrimary, fontFamily: fonts.heading }}
                    >
                      {item.name}
                    </span>
                    {item.featured && design.showFeaturedBadge && (
                      <Sparkles
                        className="h-3 w-3 shrink-0"
                        style={{ color: accent }}
                        aria-label="Featured"
                      />
                    )}
                  </div>
                  {item.description && design.showDescriptions && (
                    <p
                      className="mt-0.5 line-clamp-1 text-[9.5px]"
                      style={{ color: textSecondary }}
                    >
                      {item.description}
                    </p>
                  )}
                  {design.priceStyle !== 'accent_end' && (
                    <div className="mt-0.5">{renderPrice(item.price)}</div>
                  )}
                </div>
                {design.priceStyle === 'accent_end' ? (
                  <div className="shrink-0">{renderPrice(item.price)}</div>
                ) : (
                  !compact && (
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
            ))}
          </div>
        )}

        {/* Address & phone footer */}
        {design.showContactFooter && (menu.address || menu.phone) && (
          <div
            className="mt-3 space-y-1 border p-2.5 text-[10px]"
            style={{
              borderColor: theme.border,
              color: textSecondary,
              backgroundColor: surfaceBg,
              borderRadius: radii.card,
            }}
          >
            {menu.address && (
              <div className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accent }} />
                <span>{menu.address}</span>
              </div>
            )}
            {menu.phone && (
              <div className="flex items-center gap-1.5" dir="ltr">
                <Phone className="h-3 w-3 shrink-0" style={{ color: accent }} />
                <span className="font-mono-nums">{menu.phone}</span>
              </div>
            )}
          </div>
        )}

        {showWatermark && (
          <div className="pt-2 text-center text-[9px] opacity-70" style={{ color: textSecondary }}>
            {dict.common.poweredBy}
          </div>
        )}
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div
        className="min-h-dvh"
        style={{ backgroundColor: theme.isDark ? '#0B0908' : '#EDE5D8' }}
      >
        {phoneContent}
      </div>
    );
  }

  if (frameless) {
    return <div className="w-full">{phoneContent}</div>;
  }

  return (
    <div
      className={`mx-auto w-full rounded-[28px] border-[5px] border-[#261810] bg-[#261810] shadow-[0_14px_30px_rgba(33,19,12,0.16)] ${
        compact ? 'max-w-[244px]' : 'max-w-[264px]'
      }`}
    >
      <div className="mx-auto my-1 h-1.5 w-14 rounded-full bg-[#3E2B20]" />
      <div className="overflow-hidden rounded-[22px]">{phoneContent}</div>
    </div>
  );
}
