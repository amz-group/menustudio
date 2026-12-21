import type {
  BusinessType,
  DigitalMenu,
  LocalizedLabelTranslation,
  MenuCategory,
  MenuItem,
  MenuLanguage,
  MenuTextTranslation,
  PlanId,
} from '../types';

export interface MenuLanguageLabels {
  all: string;
  ourMenu: string;
  emptyItems: string;
  poweredBy: string;
  chooseLanguage: string;
  searchPlaceholder: string;
  favorites: string;
  myOrder: string;
  addToOrder: string;
  total: string;
  clear: string;
  showWaiterNote: string;
  close: string;
  featuredTag: string;
  defaultCategories: Record<BusinessType, string>;
}

export interface MenuLanguageConfig {
  code: MenuLanguage;
  shortName: string;
  nativeName: string;
  nameKu: string;
  nameEn: string;
  dir: 'rtl' | 'ltr';
  requiredPlan: PlanId;
  labels: MenuLanguageLabels;
}

export const MENU_LANGUAGES: MenuLanguageConfig[] = [
  {
    code: 'ckb',
    shortName: 'کوردی',
    nativeName: 'کوردی (سۆرانی)',
    nameKu: 'کوردی سۆرانی',
    nameEn: 'Kurdish (Sorani)',
    dir: 'rtl',
    requiredPlan: 'free',
    labels: {
      all: 'هەموو',
      ourMenu: 'مێنووەکەمان',
      emptyItems: 'هیچ بەرهەمێک لەم بەشەدا نییە.',
      poweredBy: 'دروستکراوە بە KRD Menu Studio',
      chooseLanguage: 'زمان هەڵبژێرە',
      searchPlaceholder: 'گەڕان لە مێنوو...',
      favorites: 'دڵخوازەکان',
      myOrder: 'داواکارییەکەم',
      addToOrder: 'زیادکردن بۆ داواکاری',
      total: 'کۆی گشتی',
      clear: 'پاککردنەوە',
      showWaiterNote: 'ئەم لیستە پیشانی کارمەندی خزمەتگوزار بدە بۆ تۆمارکردنی داواکارییەکەت.',
      close: 'داخستن',
      featuredTag: 'تایبەتی چێشتلێنەر',
      defaultCategories: {
        restaurant: 'خواردنە سەرەکییەکان',
        cafe: 'قاوە و خواردنەوەکان',
        sweets: 'شیرینەمەنییەکان',
      },
    },
  },
  {
    code: 'ar',
    shortName: 'العربية',
    nativeName: 'العربية',
    nameKu: 'عەرەبی',
    nameEn: 'Arabic',
    dir: 'rtl',
    requiredPlan: 'pro',
    labels: {
      all: 'الكل',
      ourMenu: 'قائمة الطعام',
      emptyItems: 'لا توجد أصناف في هذا القسم حالياً.',
      poweredBy: 'مُصمم بواسطة KRD Menu Studio',
      chooseLanguage: 'اختر اللغة',
      searchPlaceholder: 'ابحث في القائمة...',
      favorites: 'المفضلة',
      myOrder: 'طلبي',
      addToOrder: 'إضافة للطلب',
      total: 'الإجمالي',
      clear: 'مسح',
      showWaiterNote: 'اعرض هذه القائمة على النادل لتسجيل طلبك بسهولة.',
      close: 'إغلاق',
      featuredTag: 'اختيار الشيف',
      defaultCategories: {
        restaurant: 'الأطباق الرئيسية',
        cafe: 'القهوة والمشروبات',
        sweets: 'الحلويات والمعجنات',
      },
    },
  },
  {
    code: 'en',
    shortName: 'English',
    nativeName: 'English',
    nameKu: 'ئینگلیزی',
    nameEn: 'English',
    dir: 'ltr',
    requiredPlan: 'pro',
    labels: {
      all: 'All',
      ourMenu: 'Our Menu',
      emptyItems: 'No items in this category yet.',
      poweredBy: 'Crafted with KRD Menu Studio',
      chooseLanguage: 'Language',
      searchPlaceholder: 'Search menu...',
      favorites: 'Favorites',
      myOrder: 'My Selection',
      addToOrder: 'Add to Selection',
      total: 'Total',
      clear: 'Clear',
      showWaiterNote: 'Show this summary to your server to place your table order.',
      close: 'Close',
      featuredTag: 'Chef Special',
      defaultCategories: {
        restaurant: 'Main Dishes',
        cafe: 'Coffee & Drinks',
        sweets: 'Desserts & Pastries',
      },
    },
  },
  {
    code: 'tr',
    shortName: 'Türkçe',
    nativeName: 'Türkçe',
    nameKu: 'تورکی',
    nameEn: 'Turkish',
    dir: 'ltr',
    requiredPlan: 'business',
    labels: {
      all: 'Tümü',
      ourMenu: 'Menümüz',
      emptyItems: 'Bu kategoride henüz ürün bulunmuyor.',
      poweredBy: 'KRD Menu Studio ile hazırlandı',
      chooseLanguage: 'Dil',
      searchPlaceholder: 'Menüde ara...',
      favorites: 'Favoriler',
      myOrder: 'Seçimlerim',
      addToOrder: 'Siparişe Ekle',
      total: 'Toplam',
      clear: 'Temizle',
      showWaiterNote: 'Siparişinizi vermek için bu listeyi garsona gösterin.',
      close: 'Kapat',
      featuredTag: 'Şefin Önerisi',
      defaultCategories: {
        restaurant: 'Ana Yemekler',
        cafe: 'Kahve ve İçecekler',
        sweets: 'Tatlılar ve Pastalar',
      },
    },
  },
  {
    code: 'fa',
    shortName: 'فارسی',
    nativeName: 'فارسی',
    nameKu: 'فارسی',
    nameEn: 'Persian',
    dir: 'rtl',
    requiredPlan: 'business',
    labels: {
      all: 'همه',
      ourMenu: 'منوی ما',
      emptyItems: 'در حال حاضر موردی در این بخش وجود ندارد.',
      poweredBy: 'ساخته شده با KRD Menu Studio',
      chooseLanguage: 'زبان',
      searchPlaceholder: 'جستجو در منو...',
      favorites: 'علاقه‌مندی‌ها',
      myOrder: 'سفارش من',
      addToOrder: 'افزودن به سفارش',
      total: 'جمع کل',
      clear: 'پاک کردن',
      showWaiterNote: 'این فهرست را برای ثبت سفارش به گارسون نشان دهید.',
      close: 'بستن',
      featuredTag: 'پیشنهاد سرآشپز',
      defaultCategories: {
        restaurant: 'غذاهای اصلی',
        cafe: 'قهوه و نوشیدنی‌ها',
        sweets: 'شیرینی و دسرها',
      },
    },
  },
  {
    code: 'kmr',
    shortName: 'Kurmancî',
    nativeName: 'Kurdî (Kurmancî)',
    nameKu: 'کوردی کورمانجی',
    nameEn: 'Kurdish (Kurmanji)',
    dir: 'ltr',
    requiredPlan: 'business',
    labels: {
      all: 'Hemû',
      ourMenu: 'Menûya Me',
      emptyItems: 'Di vê beşê de hêj ti berhem tune ye.',
      poweredBy: 'Bi KRD Menu Studio hatiye çêkirin',
      chooseLanguage: 'Ziman',
      searchPlaceholder: 'Di menûyê de bigere...',
      favorites: 'Bijarte',
      myOrder: 'Daxwaza Min',
      addToOrder: 'Têxe Daxwazê',
      total: 'Giştî',
      clear: 'Paqij bike',
      showWaiterNote: 'Vê lîsteyê nîşanî xizmetkar bide da ku daxwaza te tomar bike.',
      close: 'Bigire',
      featuredTag: 'Taybetiya Aşpêj',
      defaultCategories: {
        restaurant: 'Xwarinên Sereke',
        cafe: 'Qehwe û Vexwarin',
        sweets: 'Şîrînî û Paste',
      },
    },
  },
  {
    code: 'fr',
    shortName: 'Français',
    nativeName: 'Français',
    nameKu: 'فەرەنسی',
    nameEn: 'French',
    dir: 'ltr',
    requiredPlan: 'business',
    labels: {
      all: 'Tout',
      ourMenu: 'Notre Menu',
      emptyItems: 'Aucun article dans cette catégorie pour le moment.',
      poweredBy: 'Créé avec KRD Menu Studio',
      chooseLanguage: 'Langue',
      searchPlaceholder: 'Rechercher au menu...',
      favorites: 'Favoris',
      myOrder: 'Ma Sélection',
      addToOrder: 'Ajouter à la sélection',
      total: 'Total',
      clear: 'Effacer',
      showWaiterNote: 'Montrez ce récapitulatif à votre serveur pour commander.',
      close: 'Fermer',
      featuredTag: 'Choix du Chef',
      defaultCategories: {
        restaurant: 'Plats Principaux',
        cafe: 'Cafés & Boissons',
        sweets: 'Desserts & Pâtisseries',
      },
    },
  },
  {
    code: 'de',
    shortName: 'Deutsch',
    nativeName: 'Deutsch',
    nameKu: 'ئەڵمانی',
    nameEn: 'German',
    dir: 'ltr',
    requiredPlan: 'business',
    labels: {
      all: 'Alle',
      ourMenu: 'Unsere Speisekarte',
      emptyItems: 'Derzeit keine Einträge in dieser Kategorie.',
      poweredBy: 'Erstellt mit KRD Menu Studio',
      chooseLanguage: 'Sprache',
      searchPlaceholder: 'Menü durchsuchen...',
      favorites: 'Favoriten',
      myOrder: 'Meine Auswahl',
      addToOrder: 'Zur Auswahl hinzufügen',
      total: 'Gesamt',
      clear: 'Leeren',
      showWaiterNote: 'Zeigen Sie diese Auswahl Ihrem Kellner zur Bestellung.',
      close: 'Schließen',
      featuredTag: 'Empfehlung des Kochs',
      defaultCategories: {
        restaurant: 'Hauptgerichte',
        cafe: 'Kaffee & Getränke',
        sweets: 'Desserts & Gebäck',
      },
    },
  },
];

export const ALL_MENU_LANGUAGE_CODES: MenuLanguage[] = MENU_LANGUAGES.map((l) => l.code);

export const MENU_LANGUAGE_MAP: Record<MenuLanguage, MenuLanguageConfig> = MENU_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<MenuLanguage, MenuLanguageConfig>
);

export function normalizeMenuLanguage(raw: unknown): MenuLanguage {
  if (typeof raw === 'string' && raw in MENU_LANGUAGE_MAP) {
    return raw as MenuLanguage;
  }
  return 'ckb';
}

export function getMenuLanguageConfig(code: MenuLanguage | string | undefined): MenuLanguageConfig {
  return MENU_LANGUAGE_MAP[normalizeMenuLanguage(code)];
}

export function isMenuLanguageRtl(code: MenuLanguage | string | undefined): boolean {
  return getMenuLanguageConfig(code).dir === 'rtl';
}

export function getRequiredPlanForMenuLanguage(code: MenuLanguage): PlanId {
  return getMenuLanguageConfig(code).requiredPlan;
}

export function resolveEnabledMenuLanguages(
  primaryLanguage: MenuLanguage | string | undefined,
  enabledLanguages?: unknown
): MenuLanguage[] {
  const primary = normalizeMenuLanguage(primaryLanguage);
  const seen = new Set<MenuLanguage>();
  const result: MenuLanguage[] = [];

  if (Array.isArray(enabledLanguages)) {
    for (const raw of enabledLanguages) {
      if (typeof raw === 'string' && raw in MENU_LANGUAGE_MAP) {
        const code = raw as MenuLanguage;
        if (!seen.has(code)) {
          seen.add(code);
          result.push(code);
        }
      }
    }
  }

  if (!seen.has(primary)) {
    result.unshift(primary);
  }
  return result.slice(0, 8);
}

export function toggleEnabledMenuLanguage(
  currentPrimary: MenuLanguage,
  currentEnabled: MenuLanguage[],
  target: MenuLanguage
): { primary: MenuLanguage; enabled: MenuLanguage[] } {
  const normalizedList = resolveEnabledMenuLanguages(currentPrimary, currentEnabled);
  const exists = normalizedList.includes(target);
  if (exists) {
    if (normalizedList.length <= 1) {
      return { primary: currentPrimary, enabled: normalizedList };
    }
    const nextEnabled = normalizedList.filter((c) => c !== target);
    const nextPrimary = currentPrimary === target ? nextEnabled[0] : currentPrimary;
    return { primary: nextPrimary, enabled: nextEnabled };
  }
  const nextEnabled = [...normalizedList, target].slice(0, 8);
  return { primary: currentPrimary, enabled: nextEnabled };
}

export function resolveMenuText(
  menu: Pick<DigitalMenu, 'language' | 'name' | 'subtitle' | 'address' | 'translations'>,
  activeLang: MenuLanguage
): { name: string; subtitle: string; address: string } {
  const primary = normalizeMenuLanguage(menu.language);
  if (activeLang === primary) {
    return {
      name: menu.name,
      subtitle: menu.subtitle ?? '',
      address: menu.address ?? '',
    };
  }
  const tr = menu.translations?.[activeLang];
  return {
    name: tr?.name?.trim() || menu.name,
    subtitle: tr?.subtitle?.trim() || menu.subtitle || '',
    address: tr?.address?.trim() || menu.address || '',
  };
}

export function resolveCategoryText(
  cat: Pick<MenuCategory, 'name' | 'description' | 'translations'>,
  activeLang: MenuLanguage,
  primaryLang: MenuLanguage
): { name: string; description: string } {
  if (activeLang === primaryLang) {
    return {
      name: cat.name,
      description: cat.description ?? '',
    };
  }
  const tr = cat.translations?.[activeLang];
  return {
    name: tr?.name?.trim() || cat.name,
    description: tr?.description?.trim() || cat.description || '',
  };
}

export function resolveItemText(
  item: Pick<MenuItem, 'name' | 'description' | 'translations'>,
  activeLang: MenuLanguage,
  primaryLang: MenuLanguage
): { name: string; description: string } {
  if (activeLang === primaryLang) {
    return {
      name: item.name,
      description: item.description ?? '',
    };
  }
  const tr = item.translations?.[activeLang];
  return {
    name: tr?.name?.trim() || item.name,
    description: tr?.description?.trim() || item.description || '',
  };
}

export function sanitizeMenuTranslationsForCloud(
  raw: unknown
): Partial<Record<MenuLanguage, MenuTextTranslation>> {
  const out: Partial<Record<MenuLanguage, MenuTextTranslation>> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!(key in MENU_LANGUAGE_MAP) || !val || typeof val !== 'object') continue;
    const obj = val as Record<string, unknown>;
    const entry: MenuTextTranslation = {};
    if (typeof obj.name === 'string' && obj.name.trim()) {
      entry.name = obj.name.trim().slice(0, 100);
    }
    if (typeof obj.subtitle === 'string' && obj.subtitle.trim()) {
      entry.subtitle = obj.subtitle.trim().slice(0, 180);
    }
    if (typeof obj.address === 'string' && obj.address.trim()) {
      entry.address = obj.address.trim().slice(0, 160);
    }
    if (Object.keys(entry).length > 0) {
      out[key as MenuLanguage] = entry;
    }
  }
  return out;
}

export function sanitizeLocalizedTranslationsForCloud(
  raw: unknown,
  maxName: number,
  maxDesc: number
): Partial<Record<MenuLanguage, LocalizedLabelTranslation>> {
  const out: Partial<Record<MenuLanguage, LocalizedLabelTranslation>> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!(key in MENU_LANGUAGE_MAP) || !val || typeof val !== 'object') continue;
    const obj = val as Record<string, unknown>;
    const entry: LocalizedLabelTranslation = {};
    if (typeof obj.name === 'string' && obj.name.trim()) {
      entry.name = obj.name.trim().slice(0, maxName);
    }
    if (typeof obj.description === 'string' && obj.description.trim()) {
      entry.description = obj.description.trim().slice(0, maxDesc);
    }
    if (Object.keys(entry).length > 0) {
      out[key as MenuLanguage] = entry;
    }
  }
  return out;
}
