import type { MenuCornerRadius, MenuDesignOptions, MenuFontStyle } from '../types';
import { sanitizeImageSource } from './imageUpload';

export const DEFAULT_DESIGN_OPTIONS: MenuDesignOptions = {
  layoutStyle: 'list',
  headerStyle: 'hero',
  cardStyle: 'bordered',
  fontStyle: 'classic',
  cornerRadius: 'rounded',
  priceStyle: 'inline',
  coverHeight: 'standard',
  showDescriptions: true,
  showImages: true,
  showFeaturedBadge: true,
  showContactFooter: true,
};

export function resolveDesignOptions(
  options?: Partial<MenuDesignOptions> | null
): MenuDesignOptions {
  if (!options) return { ...DEFAULT_DESIGN_OPTIONS };
  return {
    layoutStyle:
      options.layoutStyle === 'grid' ||
      options.layoutStyle === 'editorial' ||
      options.layoutStyle === 'showcase'
        ? options.layoutStyle
        : 'list',
    headerStyle:
      options.headerStyle === 'compact' || options.headerStyle === 'centered_crest'
        ? options.headerStyle
        : 'hero',
    cardStyle:
      options.cardStyle === 'elevated' || options.cardStyle === 'minimal'
        ? options.cardStyle
        : 'bordered',
    fontStyle:
      options.fontStyle === 'modern' || options.fontStyle === 'royal'
        ? options.fontStyle
        : 'classic',
    cornerRadius:
      options.cornerRadius === 'sharp' || options.cornerRadius === 'soft'
        ? options.cornerRadius
        : 'rounded',
    priceStyle:
      options.priceStyle === 'badge' || options.priceStyle === 'accent_end'
        ? options.priceStyle
        : 'inline',
    coverHeight:
      options.coverHeight === 'compact' || options.coverHeight === 'tall'
        ? options.coverHeight
        : 'standard',
    showDescriptions:
      typeof options.showDescriptions === 'boolean' ? options.showDescriptions : true,
    showImages: typeof options.showImages === 'boolean' ? options.showImages : true,
    showFeaturedBadge:
      typeof options.showFeaturedBadge === 'boolean' ? options.showFeaturedBadge : true,
    showContactFooter:
      typeof options.showContactFooter === 'boolean' ? options.showContactFooter : true,
    logoUrl: options.logoUrl ? sanitizeImageSource(options.logoUrl) || undefined : undefined,
    customCanvasBg: isHexColor(options.customCanvasBg) ? options.customCanvasBg : undefined,
    customSurfaceBg: isHexColor(options.customSurfaceBg) ? options.customSurfaceBg : undefined,
    customHeaderBg: isHexColor(options.customHeaderBg) ? options.customHeaderBg : undefined,
    customTextColor: isHexColor(options.customTextColor) ? options.customTextColor : undefined,
  };
}

export function isHexColor(value?: string): value is string {
  return Boolean(value && /^#[0-9a-fA-F]{6}$/.test(value));
}

export function getRadiusPx(radius: MenuCornerRadius): { card: string; media: string; chip: string } {
  if (radius === 'sharp') {
    return { card: '4px', media: '3px', chip: '4px' };
  }
  if (radius === 'soft') {
    return { card: '18px', media: '14px', chip: '9999px' };
  }
  return { card: '12px', media: '8px', chip: '8px' };
}

export function getFontFamilyCss(fontStyle: MenuFontStyle, isRtl: boolean): {
  heading: string;
  body: string;
} {
  if (fontStyle === 'modern') {
    return {
      heading: isRtl
        ? "'Vazirmatn', 'DM Sans', sans-serif"
        : "'DM Sans', 'Vazirmatn', sans-serif",
      body: isRtl
        ? "'Vazirmatn', 'DM Sans', sans-serif"
        : "'DM Sans', 'Vazirmatn', sans-serif",
    };
  }
  if (fontStyle === 'royal') {
    return {
      heading: "'Cormorant Garamond', 'Playfair Display', 'Vazirmatn', Georgia, serif",
      body: isRtl
        ? "'Vazirmatn', 'Cormorant Garamond', serif"
        : "'Cormorant Garamond', 'DM Sans', Georgia, serif",
    };
  }
  return {
    heading: "'Playfair Display', 'Vazirmatn', Georgia, serif",
    body: isRtl
      ? "'Vazirmatn', 'DM Sans', sans-serif"
      : "'DM Sans', 'Vazirmatn', sans-serif",
  };
}

export function sanitizeDesignOptionsForCloud(
  options?: Partial<MenuDesignOptions> | null
): Record<string, string | boolean> {
  const resolved = resolveDesignOptions(options);
  const out: Record<string, string | boolean> = {
    layoutStyle: resolved.layoutStyle,
    headerStyle: resolved.headerStyle,
    cardStyle: resolved.cardStyle,
    fontStyle: resolved.fontStyle,
    cornerRadius: resolved.cornerRadius,
    priceStyle: resolved.priceStyle,
    coverHeight: resolved.coverHeight,
    showDescriptions: resolved.showDescriptions,
    showImages: resolved.showImages,
    showFeaturedBadge: resolved.showFeaturedBadge,
    showContactFooter: resolved.showContactFooter,
  };
  if (resolved.logoUrl) out.logoUrl = resolved.logoUrl;
  if (resolved.customCanvasBg) out.customCanvasBg = resolved.customCanvasBg;
  if (resolved.customSurfaceBg) out.customSurfaceBg = resolved.customSurfaceBg;
  if (resolved.customHeaderBg) out.customHeaderBg = resolved.customHeaderBg;
  if (resolved.customTextColor) out.customTextColor = resolved.customTextColor;
  return out;
}
