import type { MenuThemeId } from '../types';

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
}

export const MENU_THEMES: Record<MenuThemeId, MenuThemeConfig> = {
  classic_luxury: {
    id: 'classic_luxury',
    nameKu: 'کلاسیک لەکشەری',
    nameEn: 'Classic Luxury',
    descriptionKu: 'ڕەنگی قاوەیی تۆخ و زێڕین بۆ چێشتخانە و شوێنە گرانبەهاکان',
    descriptionEn: 'Espresso wood & warm gold tailored for fine dining',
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
  },
  modern_clean: {
    id: 'modern_clean',
    nameKu: 'مۆدێرن و سادە',
    nameEn: 'Modern Clean',
    descriptionKu: 'دیزاینی ڕووناک، پاک و خێرا بۆ کافی و فاست فوودی مۆدێرن',
    descriptionEn: 'Bright minimalist editorial layout for casual venues',
    minPlan: 'free',
    canvasBg: '#F8F9F7',
    surfaceBg: '#FFFFFF',
    headerBg: '#1F2925',
    textPrimary: '#1A2420',
    textSecondary: '#5D6B65',
    accent: '#2D6A4F',
    accentText: '#FFFFFF',
    border: '#E2E7E4',
    chipActiveBg: '#1F2925',
    chipActiveText: '#FFFFFF',
    chipInactiveBg: '#EDF1EE',
    chipInactiveText: '#495750',
    previewGradient: 'linear-gradient(145deg, #EEF2EF 0%, #D9E2DC 55%, #2D6A4F 100%)',
    previewAccentBar: '#2D6A4F',
    isDark: false,
  },
  dark_elegant: {
    id: 'dark_elegant',
    nameKu: 'ڕەشی شاهانە',
    nameEn: 'Dark Elegant',
    descriptionKu: 'تاریکی مەخمەلی بە هێڵی زێڕین بۆ لاونج و ڕێستۆرانتی شەوانە',
    descriptionEn: 'Obsidian velvet with champagne gold for evening dining',
    minPlan: 'pro',
    canvasBg: '#141110',
    surfaceBg: '#1E1A18',
    headerBg: '#0C0A09',
    textPrimary: '#F5EFE6',
    textSecondary: '#B3A695',
    accent: '#D2A85A',
    accentText: '#141110',
    border: '#322B26',
    chipActiveBg: '#D2A85A',
    chipActiveText: '#141110',
    chipInactiveBg: '#26201D',
    chipInactiveText: '#C9BCA9',
    previewGradient: 'linear-gradient(145deg, #0D0B0A 0%, #241C16 60%, #7C5C24 100%)',
    previewAccentBar: '#D2A85A',
    isDark: true,
  },
  coffee_vintage: {
    id: 'coffee_vintage',
    nameKu: 'کافی ڤینتێج',
    nameEn: 'Coffee Vintage',
    descriptionKu: 'شێوازی گەرم و قاوەیی ڕۆستکراو بۆ کۆفی شۆپ و برۆدینگ',
    descriptionEn: 'Roasted bean & parchment palette for specialty cafes',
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
  },
};

export const THEME_LIST: MenuThemeConfig[] = Object.values(MENU_THEMES);

export function getThemeConfig(themeId: MenuThemeId): MenuThemeConfig {
  return MENU_THEMES[themeId] ?? MENU_THEMES.classic_luxury;
}
