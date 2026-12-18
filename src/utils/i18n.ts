import type { AppLanguage } from '../types';

export interface Dictionary {
  brandName: string;
  brandTagline: string;
  nav: {
    dashboard: string;
    menus: string;
    categories: string;
    products: string;
    design: string;
    qr: string;
    analytics: string;
    ai: string;
    settings: string;
  };
  searchPlaceholder: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  addMenu: string;
  addCategory: string;
  addProduct: string;
  kpis: {
    activeMenus: string;
    totalProducts: string;
    totalViews: string;
    uniqueVisitors: string;
  };
  charts: {
    performanceTitle: string;
    performanceSubtitle: string;
    devicesTitle: string;
    viewsLabel: string;
    mobile: string;
    desktop: string;
    tablet: string;
  };
  recentMenus: string;
  livePreview: string;
  openCustomerView: string;
  table: {
    name: string;
    type: string;
    items: string;
    views: string;
    status: string;
    updated: string;
    actions: string;
  };
  status: {
    published: string;
    draft: string;
  };
  businessTypes: {
    all: string;
    restaurant: string;
    cafe: string;
    sweets: string;
  };
  plans: {
    free: string;
    pro: string;
    business: string;
    managePlan: string;
    activeLabel: string;
    limitReachedTitle: string;
    limitReachedMenu: string;
    limitReachedCategory: string;
    limitReachedItem: string;
    upgradeNow: string;
    currentPlan: string;
    selectPlan: string;
    perMonth: string;
    freeForever: string;
    menusLimit: string;
    categoriesLimit: string;
    itemsLimit: string;
    themesLimit: string;
    customBrand: string;
    svgExport: string;
    aiConsultant: string;
    watermarkFree: string;
    included: string;
    notIncluded: string;
  };
  editor: {
    infoTab: string;
    categoriesTab: string;
    productsTab: string;
    designTab: string;
    publishTab: string;
    menuName: string;
    subtitle: string;
    slug: string;
    address: string;
    phone: string;
    currency: string;
    language: string;
    coverPhoto: string;
    saveChanges: string;
    savedNotice: string;
    itemName: string;
    itemDesc: string;
    itemPrice: string;
    itemCategory: string;
    itemImage: string;
    imageUrlOptional: string;
    available: string;
    featured: string;
    deleteConfirm: string;
    backToMenus: string;
    publishMenu: string;
    unpublishMenu: string;
    emptyItems: string;
    emptyCategories: string;
    lockedTheme: string;
  };
  qr: {
    title: string;
    subtitle: string;
    downloadPng: string;
    downloadSvg: string;
    printCard: string;
    copyLink: string;
    copied: string;
    openMenu: string;
    scanPrompt: string;
    qrColor: string;
    selectMenu: string;
  };
  design: {
    title: string;
    subtitle: string;
    themesTab: string;
    customizeTab: string;
    brandingTab: string;
    applyTheme: string;
    activeTheme: string;
    customAccent: string;
    resetAccent: string;
    resetAllDesign: string;
    proRequired: string;
    layoutStyle: string;
    layoutList: string;
    layoutGrid: string;
    layoutEditorial: string;
    headerStyle: string;
    headerHero: string;
    headerCompact: string;
    headerCrest: string;
    cardStyle: string;
    cardBordered: string;
    cardElevated: string;
    cardMinimal: string;
    fontStyle: string;
    fontClassic: string;
    fontModern: string;
    fontRoyal: string;
    cornerRadius: string;
    radiusSharp: string;
    radiusRounded: string;
    radiusSoft: string;
    priceStyle: string;
    priceInline: string;
    priceBadge: string;
    priceEnd: string;
    coverHeight: string;
    heightCompact: string;
    heightStandard: string;
    heightTall: string;
    visibilityTitle: string;
    showImages: string;
    showDescriptions: string;
    showFeatured: string;
    showContact: string;
    logoUrlLabel: string;
    customPaletteTitle: string;
    canvasBgLabel: string;
    surfaceBgLabel: string;
    headerBgLabel: string;
    textColorLabel: string;
  };
  licensing: {
    sectionTitle: string;
    sectionSubtitle: string;
    keyInputLabel: string;
    keyPlaceholder: string;
    activateBtn: string;
    activating: string;
    activateViaKey: string;
    switchToFree: string;
    paymentHowTo: string;
    activeLicenseTitle: string;
    licenseKeyLabel: string;
    activatedOnLabel: string;
    expiresOnLabel: string;
    lifetimeLabel: string;
    errorInvalidFormat: string;
    errorNotFound: string;
    errorAlreadyUsed: string;
    errorRevoked: string;
    successActivated: string;
    adminPanelTitle: string;
    adminPanelSubtitle: string;
    generateKeyBtn: string;
    planSelectLabel: string;
    durationLabel: string;
    duration30: string;
    duration90: string;
    duration365: string;
    durationLifetime: string;
    customerNoteLabel: string;
    customerNotePlaceholder: string;
    issuedKeysTitle: string;
    statusUnused: string;
    statusUsed: string;
    statusRevoked: string;
    revokeBtn: string;
    copyKey: string;
    useKeyQuick: string;
    noKeysYet: string;
  };
  ai: {
    title: string;
    subtitle: string;
    venueTypeLabel: string;
    conceptLabel: string;
    conceptPlaceholder: string;
    generateBtn: string;
    generating: string;
    applyAsMenu: string;
    strategyTitle: string;
    thinkingSummary: string;
    samplePromptRestaurant: string;
    samplePromptCafe: string;
    samplePromptSweets: string;
  };
  auth: {
    signInGoogle: string;
    signOut: string;
    guestMode: string;
    syncedCloud: string;
  };
  common: {
    cancel: string;
    create: string;
    save: string;
    edit: string;
    delete: string;
    duplicate: string;
    preview: string;
    close: string;
    ourMenu: string;
    all: string;
    noResults: string;
    poweredBy: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Dictionary> = {
  ckb: {
    brandName: 'KRD Menu Studio',
    brandTagline: 'دروستکەری مێنووی دیجیتاڵ',
    nav: {
      dashboard: 'داشبۆرد',
      menus: 'مێنووەکان',
      categories: 'بەشەکان',
      products: 'بەرهەمەکان',
      design: 'دیزاین و شێواز',
      qr: 'کۆدی QR',
      analytics: 'ئامارەکان',
      ai: 'ڕاوێژکاری AI',
      settings: 'پلان و ڕێکخستن',
    },
    searchPlaceholder: 'گەڕان لە مێنوو، بەرهەم یان بەشەکان...',
    welcomeTitle: 'بەخێربێیت بۆ KRD Menu Studio',
    welcomeSubtitle: 'مێنووی چێشتخانە، شیرینەمەنی و کافیەکەت بە دیزاینی شاهانە لە چەند خولەکێکدا دروست بکە.',
    addMenu: 'زیادکردنی مێنوو',
    addCategory: 'زیادکردنی بەش',
    addProduct: 'زیادکردنی بەرهەم',
    kpis: {
      activeMenus: 'مێنووی چالاک',
      totalProducts: 'کۆی بەرهەمەکان',
      totalViews: 'کۆی بینینەکان',
      uniqueVisitors: 'سەردانیکەری نوێ',
    },
    charts: {
      performanceTitle: 'کارایی مێنووەکان',
      performanceSubtitle: 'بینینەکان لە ٣٠ ڕۆژی ڕابردوودا',
      devicesTitle: 'بینین بەپێی ئامێر',
      viewsLabel: 'بینین',
      mobile: 'مۆبایل',
      desktop: 'کۆمپیوتەر',
      tablet: 'تابلێت',
    },
    recentMenus: 'دواین مێنووەکان',
    livePreview: 'پێشبینینی ڕاستەوخۆ',
    openCustomerView: 'کردنەوەی وەک کڕیار',
    table: {
      name: 'ناوی مێنوو',
      type: 'جۆر',
      items: 'بەرهەم',
      views: 'بینین',
      status: 'دۆخ',
      updated: 'دواین نوێکردنەوە',
      actions: 'کردارەکان',
    },
    status: {
      published: 'بڵاوکراوەتەوە',
      draft: 'ڕەشنووس',
    },
    businessTypes: {
      all: 'هەموو',
      restaurant: 'چێشتخانە',
      cafe: 'کافی',
      sweets: 'شیرینەمەنی',
    },
    plans: {
      free: 'پلانی بێبەرامبەر (Free Limit)',
      pro: 'پلانی پڕۆ',
      business: 'پلانی بزنس',
      managePlan: 'بەڕێوەبردنی پلان',
      activeLabel: 'پلانی چالاک',
      limitReachedTitle: 'سنووری پلانی ئێستا گەیشتە کۆتایی',
      limitReachedMenu: 'لەم پلانەدا ناتوانیت مێنووی زیاتر دروست بکەیت. بۆ مێنووی زیاتر پلانەکەت بەرز بکەرەوە.',
      limitReachedCategory: 'لەم پلانەدا سنووری بەشەکان پڕبووەتەوە.',
      limitReachedItem: 'لەم پلانەدا سنووری بەرهەمەکان پڕبووەتەوە.',
      upgradeNow: 'بەرزکردنەوەی پلان',
      currentPlan: 'پلانی ئێستاتە',
      selectPlan: 'هەڵبژاردنی پلان',
      perMonth: 'مانگانە',
      freeForever: 'بێبەرامبەر بۆ هەمیشە',
      menusLimit: 'ژمارەی مێنوو',
      categoriesLimit: 'بەش بۆ هەر مێنوویەک',
      itemsLimit: 'بەرهەم بۆ هەر مێنوویەک',
      themesLimit: 'شێوازی دیزاین',
      customBrand: 'ڕەنگی براند و لۆگۆ',
      svgExport: 'داگرتنی QR بە SVG',
      aiConsultant: 'ڕاوێژکاری مێنووی AI',
      watermarkFree: 'لادانی نیشانەی ستۆدیۆ',
      included: 'بەردەستە',
      notIncluded: 'بەردەست نییە',
    },
    editor: {
      infoTab: 'زانیاری مێنوو',
      categoriesTab: 'بەشەکان',
      productsTab: 'بەرهەمەکان',
      designTab: 'دیزاین',
      publishTab: 'بڵاوکردنەوە',
      menuName: 'ناوی مێنوو',
      subtitle: 'ناونیشانی لاوەکی',
      slug: 'لینکی تایبەت (Slug)',
      address: 'ناونیشان',
      phone: 'ژمارەی مۆبایل',
      currency: 'دراو',
      language: 'زمانی مێنوو',
      coverPhoto: 'شێوەی سەرەکی',
      saveChanges: 'پاشەکەوتکردن',
      savedNotice: 'گۆڕانکارییەکان پاشەکەوت کران',
      itemName: 'ناوی بەرهەم',
      itemDesc: 'وەسفی کورت',
      itemPrice: 'نرخ',
      itemCategory: 'بەش',
      itemImage: 'وێنەی پێشنیارکراو',
      imageUrlOptional: 'لینکی وێنە (ئارەزوومەندانە https://)',
      available: 'بەردەستە',
      featured: 'دیاریکراو',
      deleteConfirm: 'دڵنیایت لە سڕینەوەی؟',
      backToMenus: 'گەڕانەوە بۆ مێنووەکان',
      publishMenu: 'بڵاوکردنەوەی مێنوو',
      unpublishMenu: 'گەڕاندنەوە بۆ ڕەشنووس',
      emptyItems: 'هیچ بەرهەمێک لەم بەشەدا نییە. یەکەم بەرهەمت زیاد بکە.',
      emptyCategories: 'هێشتا هیچ بەشێک نییە. بەشێک دروست بکە بۆ ڕێکخستنی مێنووەکە.',
      lockedTheme: 'پێویستی بە پلانی بەرزترە',
    },
    qr: {
      title: 'ستۆدیۆی کۆدی QR',
      subtitle: 'کۆدی QR دروست بکە و دایگرە یان چاپی بکە بۆ سەر مێزەکانی چێشتخانە و کافیەکەت.',
      downloadPng: 'داگرتنی PNG',
      downloadSvg: 'داگرتنی SVG',
      printCard: 'چاپکردنی کارت',
      copyLink: 'کۆپیکردنی لینک',
      copied: 'کۆپی کرا',
      openMenu: 'کردنەوەی مێنوو',
      scanPrompt: 'کۆدەکە سکان بکە بۆ بینینی مێنوو',
      qrColor: 'ڕەنگی کۆدی QR',
      selectMenu: 'هەڵبژاردنی مێنوو',
    },
    design: {
      title: 'دیزاین و شێوازی مێنوو',
      subtitle: 'تیمەکان، شێوەی ڕیزکردنی بەرهەم، سەردێڕ، شێوازی کارت، فۆنت و ڕەنگەکانی براندەکەت بە وردی دەستکاری بکە.',
      themesTab: 'شێوازەکان',
      customizeTab: 'شێوە و ڕێکخستن',
      brandingTab: 'ڕەنگ و براندینگ',
      applyTheme: 'جێبەجێکردنی شێواز',
      activeTheme: 'چالاکە',
      customAccent: 'ڕەنگی سەرەکی تایبەت',
      resetAccent: 'گەڕانەوە بۆ بنەڕەت',
      resetAllDesign: 'ڕیسێتی هەموو دیزاینەکان',
      proRequired: 'بۆ پلانی پڕۆ / بزنس',
      layoutStyle: 'شێوەی ڕیزکردنی بەرهەمەکان',
      layoutList: 'لیستی کلاسیک',
      layoutGrid: 'تۆڕی دوو ستوونی',
      layoutEditorial: 'کلاسیکی ڕیستۆرانتی شاهانە',
      headerStyle: 'شێوەی سەردێڕ (Header)',
      headerHero: 'کەڤەری تەواو',
      headerCompact: 'سەردێڕی مۆدێرنی کورت',
      headerCrest: 'تاجی شاهانەی ناوەند',
      cardStyle: 'شێوازی کارتی بەرهەم',
      cardBordered: 'چوارچێوەدار',
      cardElevated: 'سێبەردار',
      cardMinimal: 'سادە بە هێڵی جیاکەرەوە',
      fontStyle: 'شێوازی فۆنت',
      fontClassic: 'کلاسیکی شاهانە',
      fontModern: 'مۆدێرن',
      fontRoyal: 'سێریفی شاهانە',
      cornerRadius: 'سووچی گۆشەکان',
      radiusSharp: 'تیژ',
      radiusRounded: 'خڕ',
      radiusSoft: 'نەرم',
      priceStyle: 'شێوازی پیشاندانی نرخ',
      priceInline: 'لەژێر ناو',
      priceBadge: 'باجی ڕەنگدار',
      priceEnd: 'لای کۆتایی',
      coverHeight: 'بەرزی کەڤەر',
      heightCompact: 'کورت',
      heightStandard: 'ئاسایی',
      heightTall: 'بەرز',
      visibilityTitle: 'پیشاندان و شاردنەوەی بەشەکان',
      showImages: 'پیشاندانی وێنەی بەرهەمەکان',
      showDescriptions: 'پیشاندانی وەسفی بەرهەمەکان',
      showFeatured: 'پیشاندانی نیشانەی دیاریکراو',
      showContact: 'پیشاندانی ناونیشان و مۆبایل لە خوارەوە',
      logoUrlLabel: 'لینکی لۆگۆی براند (ئارەزوومەندانە https://)',
      customPaletteTitle: 'ڕەنگەکانی تەواوی مێنوو (پڕۆ / بزنس)',
      canvasBgLabel: 'ڕەنگی پاشبنەمای پەڕە',
      surfaceBgLabel: 'ڕەنگی کارتی بەرهەم',
      headerBgLabel: 'ڕەنگی سەردێڕ',
      textColorLabel: 'ڕەنگی نووسینی سەرەکی',
    },
    licensing: {
      sectionTitle: 'ئەکتیڤکردنی پلان بە کلیل (Activation Key)',
      sectionSubtitle: 'دوای پارەدان لە ڕێگەی FIB، FastPay یان ZainCash، کلیلی تاک-بەکارهێنان لێرە بنووسە بۆ کردنەوەی هەموو تایبەتمەندییەکان.',
      keyInputLabel: 'کلیلی ئەکتیڤکردن',
      keyPlaceholder: 'KRD-PRO-XXXX-XXXX',
      activateBtn: 'ئەکتیڤکردنی کلیل',
      activating: 'لە پشکنینی کلیدایە...',
      activateViaKey: 'ئەکتیڤکردن بە کلیل',
      switchToFree: 'گەڕانەوە بۆ بێبەرامبەر',
      paymentHowTo: 'پارەدان بە FIB / FastPay / ZainCash — وەرگرتنی کلیلی ئەکتیڤکردنی تایبەت',
      activeLicenseTitle: 'مۆڵەتی چالاککراو',
      licenseKeyLabel: 'کلیلی چالاک',
      activatedOnLabel: 'ڕێکەوتی چالاککردن',
      expiresOnLabel: 'بەرواری بەسەرچوون',
      lifetimeLabel: 'هەمیشەیی',
      errorInvalidFormat: 'شێوەی کلیلەکە هەڵەیە. نموونە: KRD-PRO-8M4K-9R2P',
      errorNotFound: 'ئەم کلیلە بوونی نییە. تکایە دڵنیابە لە نووسینەکە.',
      errorAlreadyUsed: 'ئەم کلیلە پێشتر بەکارهێنراوە.',
      errorRevoked: 'ئەم کلیلە هەڵوەشێنراوەتەوە.',
      successActivated: 'پلانەکە بە سەرکەوتوویی چالاک کرا!',
      adminPanelTitle: 'بەرهەمهێنانی کلیلی ئەکتیڤکردن (بەڕێوەبەر)',
      adminPanelSubtitle: 'کلیلی تاک-بەکارهێنان بۆ پلانی پڕۆ و بزنس دروست بکە و بیدە بە کڕیاران، یان کلیلە بەکارنەهێنراوەکان هەڵوەشێنەرەوە.',
      generateKeyBtn: 'دروستکردنی کلیلی نوێ',
      planSelectLabel: 'جۆری پلان',
      durationLabel: 'ماوەی کارکردن',
      duration30: '٣٠ ڕۆژ (١ مانگ)',
      duration90: '٩٠ ڕۆژ (٣ مانگ)',
      duration365: '٣٦٥ ڕۆژ (١ ساڵ)',
      durationLifetime: 'هەمیشەیی',
      customerNoteLabel: 'تێبینی کڕیار (ئارەزوومەندانە)',
      customerNotePlaceholder: 'نموونە: چێشتخانەی قەڵا - هەولێر',
      issuedKeysTitle: 'کلیلە دروستکراوەکان',
      statusUnused: 'بەکارنەهێنراو',
      statusUsed: 'بەکارهێنراو',
      statusRevoked: 'هەڵوەشاوە',
      revokeBtn: 'هەڵوەشاندنەوە',
      copyKey: 'کۆپی',
      useKeyQuick: 'تاقیکردنەوە',
      noKeysYet: 'هێشتا هیچ کلیلێک دروست نەکراوە.',
    },
    ai: {
      title: 'ڕاوێژکاری زیرەکی مێنوو',
      subtitle: 'بیرۆکەی چێشتخانە، کافی یان شیرینەمەنیەکەت بنووسە با بە بیرکردنەوەی قووڵ مێنووی تەواو و نرخ پێشنیار بکات.',
      venueTypeLabel: 'جۆری شوێن',
      conceptLabel: 'وەسفی شوێن و کڕیارەکان',
      conceptPlaceholder: 'بۆ نموونە: شیرینەمەنییەکی شاهانە لە هەولێر تایبەت بە بەکلاوای فستق، کۆنافا و کێکی مۆدێرن...',
      generateBtn: 'دروستکردنی پلان بە AI',
      generating: 'لە حاڵەتی بیرکردنەوەی قووڵ و داڕشتندایە...',
      applyAsMenu: 'زیادکردن وەک مێنووی نوێ',
      strategyTitle: 'ستراتیژی نرخ و دیزاین',
      thinkingSummary: 'پوختەی شیکردنەوە',
      samplePromptRestaurant: 'چێشتخانەیەکی کەباب و گۆشت بە شێوازی شاهانە لە سلێمانی',
      samplePromptCafe: 'کۆفی شۆپێکی سپێشالتی بۆ گەنجان لە دهۆک',
      samplePromptSweets: 'شیرینەمەنی بەکلاوا، کۆنافا و کێکی فەرەنسی لە هەولێر',
    },
    auth: {
      signInGoogle: 'چوونەژوورەوە بە Google',
      signOut: 'چوونەدەرەوە',
      guestMode: 'دۆخی پێشبینین (Local)',
      syncedCloud: 'پەیوەست بە Cloud',
    },
    common: {
      cancel: 'پاشگەزبوونەوە',
      create: 'دروستکردن',
      save: 'پاشەکەوت',
      edit: 'دەستکاری',
      delete: 'سڕینەوە',
      duplicate: 'کۆپیکردن',
      preview: 'پێشبینین',
      close: 'داخستن',
      ourMenu: 'مێنووەکەمان',
      all: 'هەموو',
      noResults: 'هیچ ئەنجامێک نەدۆزرایەوە.',
      poweredBy: 'دروستکراوە بە KRD Menu Studio',
    },
  },
  en: {
    brandName: 'KRD Menu Studio',
    brandTagline: 'Digital Menu Builder',
    nav: {
      dashboard: 'Dashboard',
      menus: 'Menus',
      categories: 'Categories',
      products: 'Products',
      design: 'Menu Design',
      qr: 'QR Codes',
      analytics: 'Analytics',
      ai: 'AI Architect',
      settings: 'Plans & Settings',
    },
    searchPlaceholder: 'Search menus, products, or categories...',
    welcomeTitle: 'Welcome to KRD Menu Studio',
    welcomeSubtitle: 'Create, style, and publish luxury digital menus for restaurants, sweets shops, and cafes in minutes.',
    addMenu: 'Add Menu',
    addCategory: 'Add Category',
    addProduct: 'Add Product',
    kpis: {
      activeMenus: 'Active Menus',
      totalProducts: 'Total Products',
      totalViews: 'Total Views',
      uniqueVisitors: 'Unique Visitors',
    },
    charts: {
      performanceTitle: 'Menu Performance',
      performanceSubtitle: 'Views in the last 30 days',
      devicesTitle: 'Views by Device',
      viewsLabel: 'Views',
      mobile: 'Mobile',
      desktop: 'Desktop',
      tablet: 'Tablet',
    },
    recentMenus: 'Recent Menus',
    livePreview: 'Live Menu Preview',
    openCustomerView: 'Open Customer View',
    table: {
      name: 'Menu Name',
      type: 'Venue Type',
      items: 'Items',
      views: 'Views',
      status: 'Status',
      updated: 'Last Updated',
      actions: 'Actions',
    },
    status: {
      published: 'Published',
      draft: 'Draft',
    },
    businessTypes: {
      all: 'All',
      restaurant: 'Restaurant',
      cafe: 'Cafe',
      sweets: 'Sweets & Bakery',
    },
    plans: {
      free: 'Free Limit Plan',
      pro: 'Pro Plan',
      business: 'Business Plan',
      managePlan: 'Manage Plan',
      activeLabel: 'Active Plan',
      limitReachedTitle: 'Current plan limit reached',
      limitReachedMenu: 'You have reached the menu limit for your current plan. Upgrade to create more menus.',
      limitReachedCategory: 'You have reached the category limit for this menu.',
      limitReachedItem: 'You have reached the item limit for this menu.',
      upgradeNow: 'Upgrade Plan',
      currentPlan: 'Current Plan',
      selectPlan: 'Select Plan',
      perMonth: '/ month',
      freeForever: 'Free forever',
      menusLimit: 'Menus allowed',
      categoriesLimit: 'Categories per menu',
      itemsLimit: 'Products per menu',
      themesLimit: 'Design themes',
      customBrand: 'Custom brand accent',
      svgExport: 'QR SVG export',
      aiConsultant: 'AI Menu Architect',
      watermarkFree: 'Remove studio footer',
      included: 'Included',
      notIncluded: 'Locked',
    },
    editor: {
      infoTab: 'Menu Info',
      categoriesTab: 'Categories',
      productsTab: 'Products',
      designTab: 'Design',
      publishTab: 'Publish',
      menuName: 'Menu Name',
      subtitle: 'Subtitle',
      slug: 'Custom Slug',
      address: 'Address',
      phone: 'Phone Number',
      currency: 'Currency',
      language: 'Menu Language',
      coverPhoto: 'Cover Style',
      saveChanges: 'Save Changes',
      savedNotice: 'Changes saved',
      itemName: 'Item Name',
      itemDesc: 'Short Description',
      itemPrice: 'Price',
      itemCategory: 'Category',
      itemImage: 'Visual Preset',
      imageUrlOptional: 'Image URL (optional https://)',
      available: 'Available',
      featured: 'Chef Special',
      deleteConfirm: 'Delete this entry?',
      backToMenus: 'Back to Menus',
      publishMenu: 'Publish Menu',
      unpublishMenu: 'Move to Draft',
      emptyItems: 'No items in this category yet. Add your first dish or drink.',
      emptyCategories: 'No categories yet. Add a section to organize your menu.',
      lockedTheme: 'Upgrade required',
    },
    qr: {
      title: 'QR Code Studio',
      subtitle: 'Generate, customize, download, or print luxury table QR codes for your venue.',
      downloadPng: 'Download PNG',
      downloadSvg: 'Download SVG',
      printCard: 'Print Table Card',
      copyLink: 'Copy Link',
      copied: 'Copied',
      openMenu: 'Open Menu',
      scanPrompt: 'Scan to explore our digital menu',
      qrColor: 'QR Code Ink Color',
      selectMenu: 'Select Menu',
    },
    design: {
      title: 'Menu Design Studio',
      subtitle: 'Fine-tune themes, dish layouts, headers, card styles, typography, and brand colors with instant live preview.',
      themesTab: 'Themes',
      customizeTab: 'Layout & Style',
      brandingTab: 'Colors & Branding',
      applyTheme: 'Apply Theme',
      activeTheme: 'Active',
      customAccent: 'Custom Accent Color',
      resetAccent: 'Reset to Default',
      resetAllDesign: 'Reset All Design',
      proRequired: 'Pro / Business',
      layoutStyle: 'Menu Item Layout',
      layoutList: 'Classic List',
      layoutGrid: '2-Column Grid',
      layoutEditorial: 'Fine Dining Editorial',
      headerStyle: 'Header Style',
      headerHero: 'Full Cover Hero',
      headerCompact: 'Compact Modern Bar',
      headerCrest: 'Centered Royal Crest',
      cardStyle: 'Card Elevation & Border',
      cardBordered: 'Bordered',
      cardElevated: 'Elevated Shadow',
      cardMinimal: 'Minimal Dividers',
      fontStyle: 'Typography Pairing',
      fontClassic: 'Classic Luxury',
      fontModern: 'Modern Sans',
      fontRoyal: 'Royal Serif',
      cornerRadius: 'Corner Radius',
      radiusSharp: 'Sharp',
      radiusRounded: 'Rounded',
      radiusSoft: 'Soft Pill',
      priceStyle: 'Price Display',
      priceInline: 'Under Title',
      priceBadge: 'Tinted Tag',
      priceEnd: 'End Column',
      coverHeight: 'Cover Height',
      heightCompact: 'Compact',
      heightStandard: 'Standard',
      heightTall: 'Tall',
      visibilityTitle: 'Element Visibility',
      showImages: 'Show item thumbnails',
      showDescriptions: 'Show item descriptions',
      showFeatured: 'Show Chef Special star',
      showContact: 'Show address & phone footer',
      logoUrlLabel: 'Brand Logo URL (optional https://)',
      customPaletteTitle: 'Full Custom Color Palette (Pro / Business)',
      canvasBgLabel: 'Page Background',
      surfaceBgLabel: 'Card Surface',
      headerBgLabel: 'Header Background',
      textColorLabel: 'Primary Text',
    },
    licensing: {
      sectionTitle: 'Activate Plan with License Key',
      sectionSubtitle: 'After purchasing a plan via FIB, FastPay, or ZainCash, enter your single-use activation key below to unlock all features.',
      keyInputLabel: 'Activation Key',
      keyPlaceholder: 'KRD-PRO-XXXX-XXXX',
      activateBtn: 'Activate Key',
      activating: 'Verifying key...',
      activateViaKey: 'Activate with Key',
      switchToFree: 'Switch to Free',
      paymentHowTo: 'Pay via FIB / FastPay / ZainCash — receive your unique activation key',
      activeLicenseTitle: 'Active License',
      licenseKeyLabel: 'Activated Key',
      activatedOnLabel: 'Activated On',
      expiresOnLabel: 'Expires On',
      lifetimeLabel: 'Lifetime',
      errorInvalidFormat: 'Invalid key format. Example: KRD-PRO-8M4K-9R2P',
      errorNotFound: 'Activation key not found. Please check your spelling.',
      errorAlreadyUsed: 'This activation key has already been redeemed.',
      errorRevoked: 'This activation key has been revoked.',
      successActivated: 'Plan activated successfully!',
      adminPanelTitle: 'Activation Key Generator (Studio Admin)',
      adminPanelSubtitle: 'Generate single-use Pro or Business license keys for paying customers and revoke unused keys anytime.',
      generateKeyBtn: 'Generate Activation Key',
      planSelectLabel: 'Target Plan',
      durationLabel: 'Duration',
      duration30: '30 Days (1 Month)',
      duration90: '90 Days (3 Months)',
      duration365: '365 Days (1 Year)',
      durationLifetime: 'Lifetime',
      customerNoteLabel: 'Customer Note (optional)',
      customerNotePlaceholder: 'e.g., Citadel Grill - Erbil',
      issuedKeysTitle: 'Issued Keys',
      statusUnused: 'Unused',
      statusUsed: 'Used',
      statusRevoked: 'Revoked',
      revokeBtn: 'Revoke',
      copyKey: 'Copy',
      useKeyQuick: 'Fill Key',
      noKeysYet: 'No activation keys issued yet.',
    },
    ai: {
      title: 'AI Menu Architect',
      subtitle: 'Describe your restaurant, cafe, or sweets shop and receive a structured menu blueprint with deep-thinking pricing strategy.',
      venueTypeLabel: 'Venue Type',
      conceptLabel: 'Concept & Target Guests',
      conceptPlaceholder: 'Example: A luxury pistachio baklava and kunafa boutique in Erbil targeting families and evening coffee guests...',
      generateBtn: 'Generate Menu Blueprint',
      generating: 'Thinking deeply & designing menu...',
      applyAsMenu: 'Create Menu from Blueprint',
      strategyTitle: 'Positioning & Pricing Strategy',
      thinkingSummary: 'Reasoning Summary',
      samplePromptRestaurant: 'Upscale Kurdish grill and kebab house in Sulaymaniyah',
      samplePromptCafe: 'Specialty espresso bar & minimalist roastery in Duhok',
      samplePromptSweets: 'Luxury baklava, kunafa, and French patisserie in Erbil',
    },
    auth: {
      signInGoogle: 'Sign in with Google',
      signOut: 'Sign Out',
      guestMode: 'Local Preview Mode',
      syncedCloud: 'Cloud Synced',
    },
    common: {
      cancel: 'Cancel',
      create: 'Create',
      save: 'Save',
      edit: 'Edit',
      delete: 'Delete',
      duplicate: 'Duplicate',
      preview: 'Preview',
      close: 'Close',
      ourMenu: 'Our Menu',
      all: 'All',
      noResults: 'No matching results found.',
      poweredBy: 'Crafted with KRD Menu Studio',
    },
  },
};

export function getDict(language: AppLanguage): Dictionary {
  return TRANSLATIONS[language] ?? TRANSLATIONS.ckb;
}
