export type AppLanguage = 'ckb' | 'en';
export type MenuLanguage = 'ckb' | 'ar' | 'en' | 'tr' | 'fa' | 'kmr' | 'fr' | 'de';
export type CurrencyCode = 'IQD' | 'USD';
export type PlanId = 'free' | 'pro' | 'business';
export type PaidPlanId = 'pro' | 'business';
export type BusinessType = 'restaurant' | 'cafe' | 'sweets';
export type MenuStatus = 'draft' | 'published';

export type MenuThemeId =
  | 'classic_luxury'
  | 'espresso_gold'
  | 'modern_clean'
  | 'dark_elegant'
  | 'coffee_vintage'
  | 'emerald_bistro'
  | 'patisserie_gold'
  | 'saffron_marble';

export type MenuLayoutStyle = 'list' | 'grid' | 'editorial' | 'showcase';
export type MenuHeaderStyle = 'hero' | 'compact' | 'centered_crest';
export type MenuCardStyle = 'bordered' | 'elevated' | 'minimal';
export type MenuFontStyle = 'classic' | 'modern' | 'royal';
export type MenuCornerRadius = 'sharp' | 'rounded' | 'soft';
export type MenuPriceStyle = 'inline' | 'badge' | 'accent_end';
export type MenuCoverHeight = 'compact' | 'standard' | 'tall';

export interface MenuDesignOptions {
  layoutStyle: MenuLayoutStyle;
  headerStyle: MenuHeaderStyle;
  cardStyle: MenuCardStyle;
  fontStyle: MenuFontStyle;
  cornerRadius: MenuCornerRadius;
  priceStyle: MenuPriceStyle;
  coverHeight: MenuCoverHeight;
  showDescriptions: boolean;
  showImages: boolean;
  showFeaturedBadge: boolean;
  showContactFooter: boolean;
  logoUrl?: string;
  customCanvasBg?: string;
  customSurfaceBg?: string;
  customHeaderBg?: string;
  customTextColor?: string;
}

export type ImagePreset =
  | 'steak'
  | 'kebab'
  | 'pasta'
  | 'burger'
  | 'salad'
  | 'breakfast'
  | 'cappuccino'
  | 'espresso'
  | 'iced_latte'
  | 'tea'
  | 'cake'
  | 'baklava'
  | 'kunafa'
  | 'croissant';

export type CategoryIconKey =
  | 'flame'
  | 'utensils'
  | 'coffee'
  | 'cake'
  | 'sparkles'
  | 'cup_soda';

export type AppView =
  | 'dashboard'
  | 'menus'
  | 'editor'
  | 'categories'
  | 'products'
  | 'design'
  | 'qr'
  | 'analytics'
  | 'profile'
  | 'settings'
  | 'about';

export type EditorTab = 'info' | 'categories' | 'products' | 'design' | 'publish';

export interface LocalizedLabelTranslation {
  name?: string;
  description?: string;
}

export interface MenuTextTranslation {
  name?: string;
  subtitle?: string;
  address?: string;
}

export interface MenuCategory {
  id: string;
  ownerId: string;
  menuId: string;
  name: string;
  description?: string;
  translations?: Partial<Record<MenuLanguage, LocalizedLabelTranslation>>;
  iconKey: CategoryIconKey;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  ownerId: string;
  menuId: string;
  categoryId: string;
  name: string;
  description?: string;
  translations?: Partial<Record<MenuLanguage, LocalizedLabelTranslation>>;
  price: number;
  imagePreset: ImagePreset;
  imageUrl?: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalMenu {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  subtitle?: string;
  businessType: BusinessType;
  themeId: MenuThemeId;
  customAccent?: string;
  designOptions?: MenuDesignOptions;
  currency: CurrencyCode;
  language: MenuLanguage;
  enabledLanguages?: MenuLanguage[];
  translations?: Partial<Record<MenuLanguage, MenuTextTranslation>>;
  status: MenuStatus;
  coverPreset: ImagePreset;
  address?: string;
  phone?: string;
  views: number;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  categories: MenuCategory[];
  items: MenuItem[];
}

export type LicenseKeyStatus = 'unused' | 'used' | 'revoked';

export interface ActivationKeyRecord {
  id: string;
  code: string;
  plan: PaidPlanId;
  durationDays: number; // 0 means lifetime
  status: LicenseKeyStatus;
  note?: string;
  createdBy: string;
  redeemedBy?: string;
  redeemedEmail?: string;
  redeemedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceProfile {
  uid: string;
  businessName: string;
  displayName?: string;
  phone?: string;
  city?: string;
  bio?: string;
  photoUrl?: string;
  plan: PlanId;
  activeLicenseKey?: string;
  licenseActivatedAt?: string;
  licenseExpiresAt?: string;
  language: AppLanguage;
  currency: CurrencyCode;
  createdAt: string;
  updatedAt: string;
}

export type VisitorDevice = 'mobile' | 'tablet' | 'desktop';

export interface MenuVisitEvent {
  id: string;
  menuId: string;
  dateKey: string; // YYYY-MM-DD
  device: VisitorDevice;
  visitorId: string;
  createdAt: string;
}

export interface DailyMetricPoint {
  dateKey: string;
  dateLabel: string;
  views: number;
  visitors: number;
}

