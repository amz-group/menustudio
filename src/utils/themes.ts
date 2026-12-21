import type {
  MenuCardStyle,
  MenuCornerRadius,
  MenuCoverHeight,
  MenuFontStyle,
  MenuHeaderStyle,
  MenuLayoutStyle,
  MenuPriceStyle,
  MenuThemeId,
} from '../types';

export interface ThemeRecommendedDesign {
  layoutStyle: MenuLayoutStyle;
  headerStyle: MenuHeaderStyle;
  cardStyle: MenuCardStyle;
  fontStyle: MenuFontStyle;
  cornerRadius: MenuCornerRadius;
  priceStyle: MenuPriceStyle;
  coverHeight: MenuCoverHeight;
}

export interface MenuThemeConfig {
  id: MenuThemeId;
  nameKu: string;
  nameEn: string;
  descriptionKu: string;
  descriptionEn: string;
  minPlan: 'free' | 'pro' | 'business';
  canvasBg: string;
  surfaceBg: string;
  headerBg: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentText: string;
  border: string;
  chipActiveBg: string;
  chipActiveText: string;
  chipInactiveBg: string;
  chipInactiveText: string;
  previewGradient: string;
  previewAccentBar: string;
  isDark: boolean;
  heroScrim: string;
  cardGlow?: string;
  recommended: ThemeRecommendedDesign;
}

export const MENU_THEMES: Record<MenuThemeId, MenuThemeConfig> = {
  espresso_gold: {
    id: 'espresso_gold',
    nameKu: 'ئێسپرێسۆی زێڕین',
    nameEn: 'Espresso Gold Cafe',
    descriptionKu: 'دیزاینی تایبەتی قاوەیی تۆخ و زێڕی مێتالیک بە کارتی شوشەیی بۆ کافی و چێشتخانە',
    descriptionEn: 'Signature roasted espresso & satin gold glass cards for luxury cafes & dining',
    minPlan: 'free',
    canvasBg: '#160F0B',
    surfaceBg: '#231710',
    headerBg: '#100A07',
    textPrimary: '#FAF1E2',
    textSecondary: '#C8B49B',
    accent: '#DFAF5A',
    accentText: '#1A110B',
    border: '#3C291C',
    chipActiveBg: '#DFAF5A',
    chipActiveText: '#1A110B',
    chipInactiveBg: '#2A1B13',
    chipInactiveText: '#EBDAC1',
    previewGradient: 'linear-gradient(145deg, #160F0B 0%, #3A2315 55%, #DFAF5A 100%)',
    previewAccentBar: '#DFAF5A',
    isDark: true,
    heroScrim:
      'linear-gradient(180deg, rgba(16,10,7,0.52) 0%, rgba(16,10,7,0.34) 42%, rgba(22,15,11,0.96) 100%)',
    cardGlow: '0 10px 28px rgba(0,0,0,0.45)',
    recommended: {
      layoutStyle: 'grid',
      headerStyle: 'hero',
      cardStyle: 'bordered',
      fontStyle: 'royal',
      cornerRadius: 'soft',
      priceStyle: 'badge',
      coverHeight: 'standard',
    },
  },
  classic_luxury: {
    id: 'classic_luxury',
    nameKu: 'کلاسیک لەکشەری',
    nameEn: 'Classic Luxury',
    descriptionKu: 'ڕەنگی کرێمی شاهانە و زێڕین بۆ چێشتخانە و شوێنە گرانبەهاکان',
    descriptionEn: 'Warm ivory parchment & brushed gold tailored for fine dining',
    minPlan: 'free',
    canvasBg: '#FBF7F0',
    surfaceBg: '#FFFFFF',
    headerBg: '#23140D',
    textPrimary: '#24160F',
    textSecondary: '#6E5A4B',
    accent: '#B0843B',
    accentText: '#FFFBF3',
    border: '#E7DCCB',
    chipActiveBg: '#24160F',
    chipActiveText: '#F8EED8',
    chipInactiveBg: '#F2EADE',
    chipInactiveText: '#5E4B3C',
    previewGradient: 'linear-gradient(145deg, #2D1910 0%, #56341D 48%, #B88B42 100%)',
    previewAccentBar: '#C89E52',
    isDark: false,
    heroScrim:
      'linear-gradient(180deg, rgba(24,14,9,0.48) 0%, rgba(24,14,9,0.38) 45%, rgba(24,14,9,0.88) 100%)',
    recommended: {
      layoutStyle: 'list',
      headerStyle: 'hero',
      cardStyle: 'bordered',
      fontStyle: 'classic',
      cornerRadius: 'rounded',
      priceStyle: 'inline',
      coverHeight: 'standard',
    },
  },
  modern_clean: {
    id: 'modern_clean',
    nameKu: 'مۆدێرن و سادە',
    nameEn: 'Modern Clean',
    descriptionKu: 'دیزاینی ڕووناک، پاک و خێرا بۆ کافی و فاست فوودی مۆدێرن',
    descriptionEn: 'Bright minimalist editorial layout for casual & modern venues',
    minPlan: 'free',
    canvasBg: '#F6F8F6',
    surfaceBg: '#FFFFFF',
    headerBg: '#1C2723',
    textPrimary: '#1A2420',
    textSecondary: '#5A6962',
    accent: '#2B684C',
    accentText: '#FFFFFF',
    border: '#E0E6E2',
    chipActiveBg: '#1C2723',
    chipActiveText: '#FFFFFF',
    chipInactiveBg: '#EBF0ED',
    chipInactiveText: '#495750',
    previewGradient: 'linear-gradient(145deg, #EEF2EF 0%, #D9E2DC 55%, #2B684C 100%)',
    previewAccentBar: '#2B684C',
    isDark: false,
    heroScrim:
      'linear-gradient(180deg, rgba(20,30,26,0.46) 0%, rgba(20,30,26,0.38) 45%, rgba(20,30,26,0.86) 100%)',
    recommended: {
      layoutStyle: 'grid',
      headerStyle: 'compact',
      cardStyle: 'elevated',
      fontStyle: 'modern',
      cornerRadius: 'rounded',
      priceStyle: 'badge',
      coverHeight: 'compact',
    },
  },
  dark_elegant: {
    id: 'dark_elegant',
    nameKu: 'ڕەشی شاهانە',
    nameEn: 'Dark Elegant',
    descriptionKu: 'تاریکی مەخمەلی بە هێڵی زێڕین بۆ لاونج و ڕێستۆرانتی شەوانە',
    descriptionEn: 'Obsidian velvet with champagne gold for evening lounges & dining',
    minPlan: 'pro',
    canvasBg: '#110F0E',
    surfaceBg: '#1C1816',
    headerBg: '#0A0908',
    textPrimary: '#F7F1E7',
    textSecondary: '#B6A896',
    accent: '#D5AC60',
    accentText: '#141110',
    border: '#302924',
    chipActiveBg: '#D5AC60',
    chipActiveText: '#141110',
    chipInactiveBg: '#241F1C',
    chipInactiveText: '#CFC2AF',
    previewGradient: 'linear-gradient(145deg, #0D0B0A 0%, #241C16 60%, #7C5C24 100%)',
    previewAccentBar: '#D5AC60',
    isDark: true,
    heroScrim:
      'linear-gradient(180deg, rgba(10,9,8,0.5) 0%, rgba(10,9,8,0.34) 40%, rgba(17,15,14,0.96) 100%)',
    cardGlow: '0 10px 26px rgba(0,0,0,0.48)',
    recommended: {
      layoutStyle: 'showcase',
      headerStyle: 'hero',
      cardStyle: 'elevated',
      fontStyle: 'royal',
      cornerRadius: 'rounded',
      priceStyle: 'badge',
      coverHeight: 'tall',
    },
  },
  emerald_bistro: {
    id: 'emerald_bistro',
    nameKu: 'بیسترۆی زمڕووت',
    nameEn: 'Emerald Royal Bistro',
    descriptionKu: 'سەوزی زمڕووتی قووڵ لەگەڵ زێڕی شامپاین بۆ چێشتخانە و کافی گرانبەها',
    descriptionEn: 'Deep botanical emerald & satin champagne for upscale bistros & lounges',
    minPlan: 'pro',
    canvasBg: '#0D1B17',
    surfaceBg: '#142923',
    headerBg: '#091411',
    textPrimary: '#F5EFE3',
    textSecondary: '#A8BDB5',
    accent: '#E0BE74',
    accentText: '#0D1B17',
    border: '#244138',
    chipActiveBg: '#E0BE74',
    chipActiveText: '#0D1B17',
    chipInactiveBg: '#1B342C',
    chipInactiveText: '#DCE8E2',
    previewGradient: 'linear-gradient(145deg, #091411 0%, #173C31 56%, #E0BE74 100%)',
    previewAccentBar: '#E0BE74',
    isDark: true,
    heroScrim:
      'linear-gradient(180deg, rgba(9,20,17,0.5) 0%, rgba(9,20,17,0.34) 44%, rgba(13,27,23,0.96) 100%)',
    cardGlow: '0 10px 28px rgba(0,0,0,0.44)',
    recommended: {
      layoutStyle: 'showcase',
      headerStyle: 'centered_crest',
      cardStyle: 'bordered',
      fontStyle: 'royal',
      cornerRadius: 'soft',
      priceStyle: 'badge',
      coverHeight: 'standard',
    },
  },
  coffee_vintage: {
    id: 'coffee_vintage',
    nameKu: 'کافی ڤینتێج',
    nameEn: 'Coffee Vintage',
    descriptionKu: 'شێوازی گەرم و قاوەیی ڕۆستکراو بۆ کۆفی شۆپ و برۆدینگ',
    descriptionEn: 'Roasted bean & heritage parchment palette for specialty cafes',
    minPlan: 'pro',
    canvasBg: '#F4ECE1',
    surfaceBg: '#FBF6EE',
    headerBg: '#3D261A',
    textPrimary: '#331F15',
    textSecondary: '#7A5B47',
    accent: '#8D542E',
    accentText: '#FFF8F1',
    border: '#DCCBB6',
    chipActiveBg: '#3D261A',
    chipActiveText: '#F8ECDC',
    chipInactiveBg: '#E9DBC8',
    chipInactiveText: '#5C3D2A',
    previewGradient: 'linear-gradient(145deg, #3A2215 0%, #6D4126 52%, #C9986B 100%)',
    previewAccentBar: '#A86A3D',
    isDark: false,
    heroScrim:
      'linear-gradient(180deg, rgba(45,26,16,0.46) 0%, rgba(45,26,16,0.36) 44%, rgba(45,26,16,0.88) 100%)',
    recommended: {
      layoutStyle: 'editorial',
      headerStyle: 'centered_crest',
      cardStyle: 'minimal',
      fontStyle: 'classic',
      cornerRadius: 'sharp',
      priceStyle: 'accent_end',
      coverHeight: 'standard',
    },
  },
  patisserie_gold: {
    id: 'patisserie_gold',
    nameKu: 'شیرینەمەنی زێڕین',
    nameEn: 'Patisserie Gold',
    descriptionKu: 'ڕەنگی گوڵی کاڵ و بڕۆنز بۆ شیرینەمەنی و بەکلاوا و کێک',
    descriptionEn: 'Blush ivory & antique bronze for luxury bakeries & sweets',
    minPlan: 'business',
    canvasBg: '#FCF5F2',
    surfaceBg: '#FFFFFF',
    headerBg: '#462626',
    textPrimary: '#3A1F1E',
    textSecondary: '#7D5C5A',
    accent: '#B57B5E',
    accentText: '#FFFBF9',
    border: '#EEDCD6',
    chipActiveBg: '#462626',
    chipActiveText: '#FCEEE9',
    chipInactiveBg: '#F4E5DF',
    chipInactiveText: '#6B4745',
    previewGradient: 'linear-gradient(145deg, #4B2828 0%, #8C534E 50%, #E7C3B0 100%)',
    previewAccentBar: '#C89275',
    isDark: false,
    heroScrim:
      'linear-gradient(180deg, rgba(58,29,29,0.46) 0%, rgba(58,29,29,0.34) 44%, rgba(58,29,29,0.88) 100%)',
    recommended: {
      layoutStyle: 'grid',
      headerStyle: 'centered_crest',
      cardStyle: 'elevated',
      fontStyle: 'royal',
      cornerRadius: 'soft',
      priceStyle: 'badge',
      coverHeight: 'standard',
    },
  },
  saffron_marble: {
    id: 'saffron_marble',
    nameKu: 'مەڕمەڕی زەعفەران',
    nameEn: 'Saffron Marble',
    descriptionKu: 'مەڕمەڕی گەرم و ڕەنگی زەعفەرانی شاهانە بۆ چێشتخانە ڕەسەنەکان و نانی بەیانی',
    descriptionEn: 'Warm travertine stone & saffron terracotta for artisanal dining & brunch',
    minPlan: 'business',
    canvasBg: '#F9F2E7',
    surfaceBg: '#FFFDF8',
    headerBg: '#321912',
    textPrimary: '#2D160F',
    textSecondary: '#745646',
    accent: '#C46828',
    accentText: '#FFFBF5',
    border: '#E8D8C2',
    chipActiveBg: '#321912',
    chipActiveText: '#FCEAD2',
    chipInactiveBg: '#EFE2CE',
    chipInactiveText: '#624435',
    previewGradient: 'linear-gradient(145deg, #321912 0%, #8E441A 52%, #EAB974 100%)',
    previewAccentBar: '#C46828',
    isDark: false,
    heroScrim:
      'linear-gradient(180deg, rgba(42,20,13,0.48) 0%, rgba(42,20,13,0.36) 44%, rgba(42,20,13,0.88) 100%)',
    recommended: {
      layoutStyle: 'showcase',
      headerStyle: 'hero',
      cardStyle: 'bordered',
      fontStyle: 'classic',
      cornerRadius: 'rounded',
      priceStyle: 'badge',
      coverHeight: 'tall',
    },
  },
};

export const THEME_LIST: MenuThemeConfig[] = Object.values(MENU_THEMES);

export function getThemeConfig(themeId: MenuThemeId): MenuThemeConfig {
  return MENU_THEMES[themeId] ?? MENU_THEMES.classic_luxury;
}
