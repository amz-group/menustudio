import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Globe,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AppLanguage,
  BusinessType,
  CategoryIconKey,
  CurrencyCode,
  DigitalMenu,
  EditorTab,
  ImagePreset,
  LocalizedLabelTranslation,
  MenuCategory,
  MenuItem,
  MenuLanguage,
  MenuTextTranslation,
  MenuThemeId,
  PlanId,
} from '../types';
import { getDict } from '../utils/i18n';
import {
  getMenuLanguageConfig,
  MENU_LANGUAGES,
  normalizeMenuLanguage,
  resolveEnabledMenuLanguages,
  sanitizeLocalizedTranslationsForCloud,
  sanitizeMenuTranslationsForCloud,
  toggleEnabledMenuLanguage,
} from '../utils/menuLanguages';
import {
  canAddCategory,
  canAddItem,
  formatPrice,
  getPlanLimits,
  isMenuLanguageUnlocked,
  isThemeUnlocked,
  slugifyMenuName,
} from '../utils/plans';
import { sanitizeImageSource } from '../utils/imageUpload';
import { resolveDesignOptions } from '../utils/designOptions';
import { getThemeConfig, THEME_LIST } from '../utils/themes';
import { DishVisual, IMAGE_PRESETS, IMAGE_PRESET_KEYS } from './DishVisual';
import { ImageUploadField } from './ImageUploadField';
import { MobileMenuPreview } from './MobileMenuPreview';

interface MenuEditorViewProps {
  menu: DigitalMenu;
  initialTab?: EditorTab;
  language: AppLanguage;
  planId: PlanId;
  onBack: () => void;
  onUpdateMenu: (updated: DigitalMenu) => void;
  onOpenCustomerView: (menu: DigitalMenu) => void;
  onUpgradePrompt: () => void;
}

const ICON_OPTIONS: CategoryIconKey[] = [
  'flame',
  'utensils',
  'coffee',
  'cake',
  'sparkles',
  'cup_soda',
];

export function MenuEditorView({
  menu,
  initialTab = 'products',
  language,
  planId,
  onBack,
  onUpdateMenu,
  onOpenCustomerView,
  onUpgradePrompt,
}: MenuEditorViewProps) {
  const dict = getDict(language);
  const limits = getPlanLimits(planId);
  const isRtl = language === 'ckb';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<EditorTab>(initialTab);
  const [selectedCatId, setSelectedCatId] = useState<string>(menu.categories[0]?.id ?? '');
  const [savedBanner, setSavedBanner] = useState(false);

  // Category creation / editing state
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<CategoryIconKey>('utensils');
  const [catTranslations, setCatTranslations] = useState<
    Partial<Record<MenuLanguage, LocalizedLabelTranslation>>
  >({});
  const [showCatForm, setShowCatForm] = useState(false);

  // Item creation/editing state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [showItemForm, setShowItemForm] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemTranslations, setItemTranslations] = useState<
    Partial<Record<MenuLanguage, LocalizedLabelTranslation>>
  >({});
  const [itemLangTab, setItemLangTab] = useState<MenuLanguage>(normalizeMenuLanguage(menu.language));
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState(menu.categories[0]?.id ?? '');
  const [itemPreset, setItemPreset] = useState<ImagePreset>('steak');
  const [itemUrl, setItemUrl] = useState('');
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemError, setItemError] = useState('');

  const initialPrimaryLang = normalizeMenuLanguage(menu.language);
  const initialEnabledLangs = resolveEnabledMenuLanguages(initialPrimaryLang, menu.enabledLanguages);

  // Menu info local draft
  const [infoDraft, setInfoDraft] = useState({
    name: menu.name,
    subtitle: menu.subtitle ?? '',
    slug: menu.slug,
    businessType: menu.businessType as BusinessType,
    currency: menu.currency as CurrencyCode,
    language: initialPrimaryLang,
    enabledLanguages: initialEnabledLangs,
    translations: (menu.translations ?? {}) as Partial<Record<MenuLanguage, MenuTextTranslation>>,
    address: menu.address ?? '',
    phone: menu.phone ?? '',
    coverPreset: menu.coverPreset as ImagePreset,
  });

  const [infoTranslationTab, setInfoTranslationTab] = useState<MenuLanguage | ''>(
    initialEnabledLangs.find((c) => c !== initialPrimaryLang) ?? ''
  );

  const menuPrimaryLang = normalizeMenuLanguage(menu.language);
  const menuEnabledLanguages = resolveEnabledMenuLanguages(menuPrimaryLang, menu.enabledLanguages);
  const extraMenuLanguages = menuEnabledLanguages.filter((c) => c !== menuPrimaryLang);
  const draftExtraLanguages = infoDraft.enabledLanguages.filter((c) => c !== infoDraft.language);
  const activeInfoTrLang: MenuLanguage | '' =
    infoTranslationTab && draftExtraLanguages.includes(infoTranslationTab)
      ? infoTranslationTab
      : draftExtraLanguages[0] ?? '';

  const flashSaved = () => {
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 1800);
  };

  const activeCategoryId =
    selectedCatId && menu.categories.some((c) => c.id === selectedCatId)
      ? selectedCatId
      : menu.categories[0]?.id ?? '';

  const categoryItems = activeCategoryId
    ? menu.items.filter((i) => i.categoryId === activeCategoryId)
    : menu.items;

  const tabs: Array<{ id: EditorTab; label: string }> = [
    { id: 'info', label: dict.editor.infoTab },
    { id: 'categories', label: dict.editor.categoriesTab },
    { id: 'products', label: dict.editor.productsTab },
    { id: 'design', label: dict.editor.designTab },
    { id: 'publish', label: dict.editor.publishTab },
  ];

  const handleToggleDraftLanguage = (code: MenuLanguage) => {
    const alreadyEnabled = infoDraft.enabledLanguages.includes(code);
    if (!alreadyEnabled && !isMenuLanguageUnlocked(planId, code)) {
      onUpgradePrompt();
      return;
    }
    const next = toggleEnabledMenuLanguage(infoDraft.language, infoDraft.enabledLanguages, code);
    setInfoDraft({
      ...infoDraft,
      language: next.primary,
      enabledLanguages: next.enabled,
    });
    const nextExtra = next.enabled.filter((c) => c !== next.primary);
    if (nextExtra.length > 0 && (!infoTranslationTab || !nextExtra.includes(infoTranslationTab))) {
      setInfoTranslationTab(nextExtra[0]);
    }
  };

  const handleSaveInfo = () => {
    if (!infoDraft.name.trim()) return;
    const prevEnabled = resolveEnabledMenuLanguages(menu.language, menu.enabledLanguages);
    const hasLockedNew = infoDraft.enabledLanguages.some(
      (code) => !prevEnabled.includes(code) && !isMenuLanguageUnlocked(planId, code)
    );
    if (hasLockedNew) {
      onUpgradePrompt();
      return;
    }
    const safeEnabled = resolveEnabledMenuLanguages(infoDraft.language, infoDraft.enabledLanguages);
    onUpdateMenu({
      ...menu,
      name: infoDraft.name.trim().slice(0, 100),
      subtitle: infoDraft.subtitle.trim().slice(0, 180),
      slug: slugifyMenuName(infoDraft.slug || infoDraft.name),
      businessType: infoDraft.businessType,
      currency: infoDraft.currency,
      language: infoDraft.language,
      enabledLanguages: safeEnabled,
      translations: sanitizeMenuTranslationsForCloud(infoDraft.translations),
      address: infoDraft.address.trim().slice(0, 160),
      phone: infoDraft.phone.trim().slice(0, 40),
      coverPreset: infoDraft.coverPreset,
      updatedAt: new Date().toISOString(),
    });
    flashSaved();
  };

  const openNewCategoryForm = () => {
    if (!canAddCategory(planId, menu.categories.length)) {
      onUpgradePrompt();
      return;
    }
    setEditingCatId(null);
    setNewCatName('');
    setNewCatIcon('utensils');
    setCatTranslations({});
    setShowCatForm(true);
  };

  const openEditCategoryForm = (cat: MenuCategory) => {
    setEditingCatId(cat.id);
    setNewCatName(cat.name);
    setNewCatIcon(cat.iconKey);
    setCatTranslations({ ...(cat.translations ?? {}) });
    setShowCatForm(true);
  };

  const handleSaveCategory = () => {
    if (!newCatName.trim()) return;
    const now = new Date().toISOString();
    const cleanTr = sanitizeLocalizedTranslationsForCloud(catTranslations, 80, 160);

    if (editingCatId) {
      const nextCats = menu.categories.map((c) =>
        c.id === editingCatId
          ? {
              ...c,
              name: newCatName.trim().slice(0, 80),
              iconKey: newCatIcon,
              translations: cleanTr,
              updatedAt: now,
            }
          : c
      );
      onUpdateMenu({ ...menu, categories: nextCats, updatedAt: now });
    } else {
      if (!canAddCategory(planId, menu.categories.length)) {
        onUpgradePrompt();
        return;
      }
      const cat: MenuCategory = {
        id: `cat-${Date.now().toString(36)}`,
        ownerId: menu.ownerId,
        menuId: menu.id,
        name: newCatName.trim().slice(0, 80),
        translations: cleanTr,
        iconKey: newCatIcon,
        sortOrder: menu.categories.length,
        createdAt: now,
        updatedAt: now,
      };
      onUpdateMenu({
        ...menu,
        categories: [...menu.categories, cat],
        updatedAt: now,
      });
      setSelectedCatId(cat.id);
      setItemCategoryId(cat.id);
    }

    setEditingCatId(null);
    setNewCatName('');
    setCatTranslations({});
    setShowCatForm(false);
    flashSaved();
  };

  const handleDeleteCategory = (catId: string) => {
    const nextCats = menu.categories.filter((c) => c.id !== catId);
    const nextItems = menu.items.filter((i) => i.categoryId !== catId);
    onUpdateMenu({
      ...menu,
      categories: nextCats,
      items: nextItems,
      itemCount: nextItems.length,
      updatedAt: new Date().toISOString(),
    });
    if (selectedCatId === catId) {
      setSelectedCatId(nextCats[0]?.id ?? '');
    }
    flashSaved();
  };

  const openNewItemForm = () => {
    if (!canAddItem(planId, menu.items.length)) {
      onUpgradePrompt();
      return;
    }
    setEditingItemId(null);
    setItemName('');
    setItemDesc('');
    setItemTranslations({});
    setItemLangTab(menuPrimaryLang);
    setItemPrice('');
    setItemCategoryId(activeCategoryId || menu.categories[0]?.id || '');
    setItemPreset(
      menu.businessType === 'cafe'
        ? 'cappuccino'
        : menu.businessType === 'sweets'
        ? 'baklava'
        : 'steak'
    );
    setItemUrl('');
    setItemFeatured(false);
    setItemError('');
    setShowItemForm(true);
  };

  const openEditItemForm = (item: MenuItem) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemDesc(item.description ?? '');
    setItemTranslations({ ...(item.translations ?? {}) });
    setItemLangTab(menuPrimaryLang);
    setItemPrice(String(item.price));
    setItemCategoryId(item.categoryId);
    setItemPreset(item.imagePreset);
    setItemUrl(item.imageUrl ?? '');
    setItemFeatured(item.featured);
    setItemError('');
    setShowItemForm(true);
  };

  const handleSaveItem = () => {
    const priceNum = Number(itemPrice);
    if (!itemName.trim()) {
      setItemError(language === 'ckb' ? 'ناوی بەرهەم بنووسە' : 'Item name is required');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setItemError(language === 'ckb' ? 'نرخێکی دروست بنووسە' : 'Enter a valid non-negative price');
      return;
    }
    const targetCat = itemCategoryId || menu.categories[0]?.id;
    if (!targetCat) {
      setItemError(language === 'ckb' ? 'سەرەتا بەشێک دروست بکە' : 'Create a category first');
      return;
    }
    const now = new Date().toISOString();
    const cleanUrl = sanitizeImageSource(itemUrl);
    const cleanItemTr = sanitizeLocalizedTranslationsForCloud(itemTranslations, 100, 240);

    if (editingItemId) {
      const nextItems = menu.items.map((it) =>
        it.id === editingItemId
          ? {
              ...it,
              name: itemName.trim().slice(0, 100),
              description: itemDesc.trim().slice(0, 240),
              translations: cleanItemTr,
              price: priceNum,
              categoryId: targetCat,
              imagePreset: itemPreset,
              imageUrl: cleanUrl,
              featured: itemFeatured,
              updatedAt: now,
            }
          : it
      );
      onUpdateMenu({ ...menu, items: nextItems, itemCount: nextItems.length, updatedAt: now });
    } else {
      const newItem: MenuItem = {
        id: `item-${Date.now().toString(36)}`,
        ownerId: menu.ownerId,
        menuId: menu.id,
        categoryId: targetCat,
        name: itemName.trim().slice(0, 100),
        description: itemDesc.trim().slice(0, 240),
        translations: cleanItemTr,
        price: priceNum,
        imagePreset: itemPreset,
        imageUrl: cleanUrl,
        available: true,
        featured: itemFeatured,
        sortOrder: menu.items.length,
        createdAt: now,
        updatedAt: now,
      };
      const nextItems = [...menu.items, newItem];
      onUpdateMenu({ ...menu, items: nextItems, itemCount: nextItems.length, updatedAt: now });
    }
    setSelectedCatId(targetCat);
    setShowItemForm(false);
    setEditingItemId(null);
    flashSaved();
  };

  const handleToggleAvailable = (itemId: string) => {
    const now = new Date().toISOString();
    const nextItems = menu.items.map((it) =>
      it.id === itemId ? { ...it, available: !it.available, updatedAt: now } : it
    );
    onUpdateMenu({ ...menu, items: nextItems, updatedAt: now });
  };

  const handleDeleteItem = (itemId: string) => {
    const now = new Date().toISOString();
    const nextItems = menu.items.filter((it) => it.id !== itemId);
    onUpdateMenu({ ...menu, items: nextItems, itemCount: nextItems.length, updatedAt: now });
    flashSaved();
  };

  const handleSelectTheme = (themeId: MenuThemeId) => {
    if (!isThemeUnlocked(planId, themeId)) {
      onUpgradePrompt();
      return;
    }
    const themeCfg = getThemeConfig(themeId);
    const currentDesign = resolveDesignOptions(menu.designOptions);
    onUpdateMenu({
      ...menu,
      themeId,
      customAccent: undefined,
      designOptions: {
        ...currentDesign,
        ...themeCfg.recommended,
        customCanvasBg: undefined,
        customSurfaceBg: undefined,
        customHeaderBg: undefined,
        customTextColor: undefined,
      },
      updatedAt: new Date().toISOString(),
    });
    flashSaved();
  };

  return (
    <div className="space-y-5">
      {/* Editor Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={dict.editor.backToMenus}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E6DCCD] bg-[#FCF9F4] text-[#24160F] hover:bg-[#EFE6D8]"
          >
            <BackIcon className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-[19px] font-bold text-[#24160F] sm:text-[21px]">
              {menu.name}
            </h1>
            <div className="truncate text-[12px] text-[#7D6A59] tabular-nums">
              {dict.businessTypes[menu.businessType]} · {menu.categories.length}/{limits.maxCategoriesPerMenu}{' '}
              {dict.nav.categories} · {menu.items.length}/{limits.maxItemsPerMenu} {dict.table.items}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedBanner && (
            <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#2C6B46]">
              <Check className="h-4 w-4" />
              {dict.editor.savedNotice}
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenCustomerView(menu)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5C5AD] bg-[#FCF9F4] px-4 py-2 text-[13px] font-medium text-[#24160F] hover:bg-[#F3ECE1] sm:w-auto"
          >
            <Eye className="h-4 w-4" />
            <span>{dict.common.preview}</span>
          </button>
        </div>
      </div>

      {/* 5-tab bar */}
      <div className="no-scrollbar -mx-1 flex items-center gap-1 overflow-x-auto border-b border-[#E6DCCD] px-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 whitespace-nowrap px-3.5 py-3 text-[13px] font-medium transition-colors sm:px-4 sm:text-[13.5px] ${
                active ? 'text-[#24160F]' : 'text-[#7D6A59] hover:text-[#24160F]'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-full bg-[#B0843B]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Content + Live Mobile Preview split */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px] items-start">
        <div className="min-w-0 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5">
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.editor.menuName}</span>
                  <input
                    type="text"
                    value={infoDraft.name}
                    onChange={(e) => setInfoDraft({ ...infoDraft, name: e.target.value })}
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.editor.slug}</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={infoDraft.slug}
                    onChange={(e) => setInfoDraft({ ...infoDraft, slug: e.target.value })}
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 font-mono-nums text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  />
                </label>
              </div>
              <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                <span>{dict.editor.subtitle}</span>
                <input
                  type="text"
                  value={infoDraft.subtitle}
                  onChange={(e) => setInfoDraft({ ...infoDraft, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.table.type}</span>
                  <select
                    value={infoDraft.businessType}
                    onChange={(e) =>
                      setInfoDraft({ ...infoDraft, businessType: e.target.value as BusinessType })
                    }
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  >
                    <option value="restaurant">{dict.businessTypes.restaurant}</option>
                    <option value="cafe">{dict.businessTypes.cafe}</option>
                    <option value="sweets">{dict.businessTypes.sweets}</option>
                  </select>
                </label>
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.editor.currency}</span>
                  <select
                    value={infoDraft.currency}
                    onChange={(e) =>
                      setInfoDraft({ ...infoDraft, currency: e.target.value as CurrencyCode })
                    }
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  >
                    <option value="IQD">IQD (دینار)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </label>
              </div>

              {/* Multi-language Plan-gated Menu Language Picker */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5A483B]">
                    <Globe className="h-3.5 w-3.5 text-[#A67B35]" />
                    {dict.editor.language} ({infoDraft.enabledLanguages.length})
                  </span>
                  <span className="text-[11.5px] text-[#7D6A59]">
                    {language === 'ckb'
                      ? 'چەند زمانێک هەڵبژێرە تا کڕیار لە مێنووەکەدا زمانەکەی بگۆڕێت'
                      : 'Enable multiple options so guests can pick their language'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {MENU_LANGUAGES.map((langItem) => {
                    const unlocked = isMenuLanguageUnlocked(planId, langItem.code);
                    const active = infoDraft.enabledLanguages.includes(langItem.code);
                    const tierLabel =
                      langItem.requiredPlan === 'pro'
                        ? language === 'ckb'
                          ? 'پڕۆ'
                          : 'Pro'
                        : langItem.requiredPlan === 'business'
                        ? language === 'ckb'
                          ? 'بزنس'
                          : 'Business'
                        : language === 'ckb'
                        ? 'خۆڕایی'
                        : 'Free';
                    return (
                      <button
                        key={langItem.code}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleToggleDraftLanguage(langItem.code)}
                        className={`flex flex-col justify-between rounded-xl border px-3 py-2.5 text-start transition-all ${
                          active
                            ? 'border-[#B0843B] bg-[#FBF4E6] text-[#24160F] shadow-2xs'
                            : unlocked
                            ? 'border-[#E6DCCD] bg-white text-[#24160F] hover:border-[#C9B390]'
                            : 'border-[#EAE1D3] bg-[#F5EFE6] text-[#7D6A59] hover:border-[#C9B390]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate text-[13px] font-semibold">
                            {langItem.shortName}
                          </span>
                          {active ? (
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#B0843B] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          ) : !unlocked ? (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-[#9C6B16]" />
                          ) : null}
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-1 text-[10.5px]">
                          <span className="truncate text-[#8A7562]">
                            {language === 'ckb' ? langItem.nameKu : langItem.nameEn}
                          </span>
                          <span
                            className={`shrink-0 font-semibold ${
                              unlocked ? 'text-[#2C6B46]' : 'text-[#9C6B16]'
                            }`}
                          >
                            {tierLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {infoDraft.enabledLanguages.length > 1 && (
                  <div className="space-y-3 rounded-2xl border border-[#DFC9A4] bg-white p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D8] pb-2.5">
                      <span className="text-[12.5px] font-semibold text-[#24160F]">
                        {language === 'ckb'
                          ? 'زمانی سەرەکی کاتی کردنەوەی مێنوو'
                          : 'Default opening language'}
                      </span>
                      <select
                        value={infoDraft.language}
                        onChange={(e) =>
                          setInfoDraft({
                            ...infoDraft,
                            language: e.target.value as MenuLanguage,
                          })
                        }
                        className="rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-1.5 text-[12.5px] font-semibold text-[#24160F]"
                      >
                        {infoDraft.enabledLanguages.map((code) => {
                          const cfg = getMenuLanguageConfig(code);
                          return (
                            <option key={code} value={code}>
                              {cfg.nativeName}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {activeInfoTrLang && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[12px] font-medium text-[#5A483B]">
                            {language === 'ckb'
                              ? 'وەرگێڕانی زانیاری مێنوو (ئارەزوومەندانە):'
                              : 'Menu info translations (optional):'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {draftExtraLanguages.map((code) => {
                              const cfg = getMenuLanguageConfig(code);
                              const isSelected = activeInfoTrLang === code;
                              return (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={() => setInfoTranslationTab(code)}
                                  className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                    isSelected
                                      ? 'bg-[#21130C] text-[#F4D898]'
                                      : 'border border-[#E6DCCD] bg-[#FCF9F4] text-[#5A483B] hover:bg-[#EFE6D8]'
                                  }`}
                                >
                                  {cfg.shortName}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {(() => {
                          const trCfg = getMenuLanguageConfig(activeInfoTrLang);
                          const trVal = infoDraft.translations[activeInfoTrLang] ?? {};
                          const updateTrField = (
                            field: keyof MenuTextTranslation,
                            val: string
                          ) => {
                            setInfoDraft({
                              ...infoDraft,
                              translations: {
                                ...infoDraft.translations,
                                [activeInfoTrLang]: {
                                  ...trVal,
                                  [field]: val,
                                },
                              },
                            });
                          };
                          return (
                            <div
                              dir={trCfg.dir}
                              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                            >
                              <input
                                type="text"
                                value={trVal.name ?? ''}
                                onChange={(e) => updateTrField('name', e.target.value)}
                                placeholder={`${dict.editor.menuName} (${trCfg.shortName})`}
                                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={trVal.subtitle ?? ''}
                                onChange={(e) => updateTrField('subtitle', e.target.value)}
                                placeholder={`${dict.editor.subtitle} (${trCfg.shortName})`}
                                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={trVal.address ?? ''}
                                onChange={(e) => updateTrField('address', e.target.value)}
                                placeholder={`${dict.editor.address} (${trCfg.shortName})`}
                                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none sm:col-span-2"
                              />
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.editor.address}</span>
                  <input
                    type="text"
                    value={infoDraft.address}
                    onChange={(e) => setInfoDraft({ ...infoDraft, address: e.target.value })}
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                  <span>{dict.editor.phone}</span>
                  <input
                    type="text"
                    dir="ltr"
                    value={infoDraft.phone}
                    onChange={(e) => setInfoDraft({ ...infoDraft, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 font-mono-nums text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <div className="mb-2 text-[12.5px] font-medium text-[#5A483B]">
                  {dict.editor.coverPhoto}
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {IMAGE_PRESET_KEYS.slice(0, 7).map((key) => {
                    const active = infoDraft.coverPreset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setInfoDraft({ ...infoDraft, coverPreset: key })}
                        className={`overflow-hidden rounded-xl border-2 p-0.5 transition-all ${
                          active ? 'border-[#B0843B]' : 'border-transparent hover:border-[#D5C5AD]'
                        }`}
                      >
                        <DishVisual
                          preset={key}
                          alt={IMAGE_PRESETS[key].labelEn}
                          className="h-11 w-full rounded-lg"
                          iconClassName="h-4 w-4"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveInfo}
                  className="btn-brass rounded-xl px-6 py-2.5 text-[13.5px] font-semibold"
                >
                  {dict.editor.saveChanges}
                </button>
              </div>
            </div>
          )}

          {(activeTab === 'categories' || activeTab === 'products') && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[210px_minmax(0,1fr)]">
              {/* Categories rail (mirrors reference bottom-left panel) */}
              <div className="space-y-2 border-b border-[#E6DCCD] pb-4 md:border-b-0 md:border-e md:pb-0 md:pe-4">
                <div className="mb-2 text-[13px] font-semibold text-[#24160F]">
                  {dict.nav.categories}
                </div>
                {menu.categories.length === 0 ? (
                  <p className="text-[12px] text-[#8F7C6B]">{dict.editor.emptyCategories}</p>
                ) : (
                  <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:space-y-1 md:overflow-visible md:pb-0">
                    {menu.categories.map((cat) => {
                      const count = menu.items.filter((i) => i.categoryId === cat.id).length;
                      const active = activeCategoryId === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className={`group flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] transition-colors md:shrink ${
                            active
                              ? 'bg-[#F0E4D0] font-semibold text-[#24160F]'
                              : 'bg-white text-[#5E4B3C] hover:bg-[#F5EFE6] md:bg-transparent'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCatId(cat.id)}
                            className="flex min-w-0 flex-1 items-center justify-between gap-2 text-start whitespace-nowrap md:whitespace-normal"
                          >
                            <span className="truncate">{cat.name}</span>
                            <span className="font-mono-nums text-[11.5px] text-[#8F7C6B] tabular-nums">
                              ({count})
                            </span>
                          </button>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => openEditCategoryForm(cat)}
                              aria-label={`${dict.common.edit} ${cat.name}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#7D6A59] opacity-80 hover:bg-[#EFE6D8] hover:text-[#24160F] hover:opacity-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              aria-label={`${dict.common.delete} ${cat.name}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9E8B7A] opacity-80 hover:bg-red-50 hover:text-red-700 hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {showCatForm ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-[#D9CBB6] bg-white p-2.5">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder={`${dict.nav.categories} (${getMenuLanguageConfig(menuPrimaryLang).shortName})`}
                      aria-label={dict.nav.categories}
                      className="w-full rounded-lg border border-[#E6DCCD] px-2.5 py-1.5 text-[12.5px] focus:border-[#B0843B] focus:outline-none"
                    />
                    {extraMenuLanguages.length > 0 && (
                      <div className="space-y-1.5 border-t border-[#F1E9DC] pt-1.5">
                        {extraMenuLanguages.map((code) => {
                          const cfg = getMenuLanguageConfig(code);
                          return (
                            <input
                              key={code}
                              type="text"
                              dir={cfg.dir}
                              value={catTranslations[code]?.name ?? ''}
                              onChange={(e) =>
                                setCatTranslations({
                                  ...catTranslations,
                                  [code]: {
                                    ...catTranslations[code],
                                    name: e.target.value,
                                  },
                                })
                              }
                              placeholder={`${cfg.shortName}`}
                              aria-label={`${dict.nav.categories} ${cfg.shortName}`}
                              className="w-full rounded-lg border border-[#E6DCCD] bg-[#FCF9F4] px-2.5 py-1.5 text-[12px] focus:border-[#B0843B] focus:outline-none"
                            />
                          );
                        })}
                      </div>
                    )}
                    <select
                      value={newCatIcon}
                      onChange={(e) => setNewCatIcon(e.target.value as CategoryIconKey)}
                      className="w-full rounded-lg border border-[#E6DCCD] px-2 py-1.5 text-[12px]"
                    >
                      {ICON_OPTIONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handleSaveCategory}
                        className="btn-brass flex-1 rounded-lg py-1.5 text-[12px] font-semibold"
                      >
                        {editingCatId ? dict.common.save : dict.common.create}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCatForm(false);
                          setEditingCatId(null);
                        }}
                        className="rounded-lg border border-[#D9CBB6] px-2.5 py-1.5 text-[12px]"
                      >
                        {dict.common.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openNewCategoryForm}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#C9B390] bg-white py-2 text-[12.5px] font-medium text-[#5C3F17] hover:bg-[#F5ECDE]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{dict.addCategory}</span>
                  </button>
                )}
              </div>

              {/* Products list */}
              <div className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-[#24160F]">
                    {dict.nav.products}
                    {activeCategoryId &&
                      menu.categories.find((c) => c.id === activeCategoryId) &&
                      ` · ${menu.categories.find((c) => c.id === activeCategoryId)?.name}`}
                  </h2>
                  <button
                    type="button"
                    onClick={openNewItemForm}
                    className="btn-brass inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{dict.addProduct}</span>
                  </button>
                </div>

                {showItemForm && (
                  <div className="mb-4 space-y-3 rounded-2xl border border-[#D9CBB6] bg-white p-4">
                    {menuEnabledLanguages.length > 1 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE6D8] pb-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#5A483B]">
                          <Globe className="h-3.5 w-3.5 text-[#A67B35]" />
                          {language === 'ckb' ? 'زمانی نووسینی بەرهەم:' : 'Editing language:'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {menuEnabledLanguages.map((code) => {
                            const cfg = getMenuLanguageConfig(code);
                            const isSelected = itemLangTab === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => setItemLangTab(code)}
                                className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                  isSelected
                                    ? 'bg-[#21130C] text-[#F4D898]'
                                    : 'border border-[#E6DCCD] bg-[#FCF9F4] text-[#5A483B] hover:bg-[#EFE6D8]'
                                }`}
                              >
                                {cfg.shortName}
                                {code === menuPrimaryLang && (
                                  <span className="ms-1 text-[10px] opacity-75">*</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {itemLangTab === menuPrimaryLang ? (
                        <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                          <span>
                            {dict.editor.itemName} (
                            {getMenuLanguageConfig(menuPrimaryLang).shortName})
                          </span>
                          <input
                            type="text"
                            dir={getMenuLanguageConfig(menuPrimaryLang).dir}
                            value={itemName}
                            onChange={(e) => setItemName(e.target.value)}
                            className="w-full rounded-xl border border-[#D9CBB6] px-3 py-2 text-[13px] focus:border-[#B0843B] focus:outline-none"
                          />
                        </label>
                      ) : (
                        <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                          <span>
                            {dict.editor.itemName} ({getMenuLanguageConfig(itemLangTab).shortName})
                          </span>
                          <input
                            type="text"
                            dir={getMenuLanguageConfig(itemLangTab).dir}
                            value={itemTranslations[itemLangTab]?.name ?? ''}
                            placeholder={itemName}
                            onChange={(e) =>
                              setItemTranslations({
                                ...itemTranslations,
                                [itemLangTab]: {
                                  ...itemTranslations[itemLangTab],
                                  name: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2 text-[13px] focus:border-[#B0843B] focus:outline-none"
                          />
                        </label>
                      )}
                      <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                        <span>
                          {dict.editor.itemPrice} ({menu.currency})
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={itemPrice}
                          onChange={(e) => setItemPrice(e.target.value)}
                          className="w-full rounded-xl border border-[#D9CBB6] px-3 py-2 font-mono-nums text-[13px] focus:border-[#B0843B] focus:outline-none"
                        />
                      </label>
                    </div>
                    {itemLangTab === menuPrimaryLang ? (
                      <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                        <span>
                          {dict.editor.itemDesc} ({getMenuLanguageConfig(menuPrimaryLang).shortName})
                        </span>
                        <input
                          type="text"
                          dir={getMenuLanguageConfig(menuPrimaryLang).dir}
                          value={itemDesc}
                          onChange={(e) => setItemDesc(e.target.value)}
                          className="w-full rounded-xl border border-[#D9CBB6] px-3 py-2 text-[13px] focus:border-[#B0843B] focus:outline-none"
                        />
                      </label>
                    ) : (
                      <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                        <span>
                          {dict.editor.itemDesc} ({getMenuLanguageConfig(itemLangTab).shortName})
                        </span>
                        <input
                          type="text"
                          dir={getMenuLanguageConfig(itemLangTab).dir}
                          value={itemTranslations[itemLangTab]?.description ?? ''}
                          placeholder={itemDesc}
                          onChange={(e) =>
                            setItemTranslations({
                              ...itemTranslations,
                              [itemLangTab]: {
                                ...itemTranslations[itemLangTab],
                                description: e.target.value,
                              },
                            })
                          }
                          className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2 text-[13px] focus:border-[#B0843B] focus:outline-none"
                        />
                      </label>
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                        <span>{dict.editor.itemCategory}</span>
                        <select
                          value={itemCategoryId}
                          onChange={(e) => setItemCategoryId(e.target.value)}
                          className="w-full rounded-xl border border-[#D9CBB6] px-3 py-2 text-[13px]"
                        >
                          {menu.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                        <span>{dict.editor.itemImage}</span>
                        <select
                          value={itemPreset}
                          onChange={(e) => setItemPreset(e.target.value as ImagePreset)}
                          className="w-full rounded-xl border border-[#D9CBB6] px-3 py-2 text-[13px]"
                        >
                          {IMAGE_PRESET_KEYS.map((k) => (
                            <option key={k} value={k}>
                              {language === 'ckb'
                                ? IMAGE_PRESETS[k].labelKu
                                : IMAGE_PRESETS[k].labelEn}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <ImageUploadField
                      label={dict.editor.imageUrlOptional}
                      value={itemUrl}
                      language={language}
                      onChange={setItemUrl}
                      maxDimension={640}
                    />
                    <label className="inline-flex items-center gap-2 text-[12.5px] text-[#4A382C]">
                      <input
                        type="checkbox"
                        checked={itemFeatured}
                        onChange={(e) => setItemFeatured(e.target.checked)}
                        className="accent-[#B0843B]"
                      />
                      <span>{dict.editor.featured}</span>
                    </label>
                    {itemError && <p className="text-[12px] font-medium text-red-700">{itemError}</p>}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleSaveItem}
                        className="btn-brass rounded-xl px-4 py-2 text-[12.5px] font-semibold"
                      >
                        {dict.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowItemForm(false)}
                        className="rounded-xl border border-[#D9CBB6] px-4 py-2 text-[12.5px] text-[#5A483B]"
                      >
                        {dict.common.cancel}
                      </button>
                    </div>
                  </div>
                )}

                {categoryItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D5C5AD] p-8 text-center text-[13px] text-[#7D6A59]">
                    {dict.editor.emptyItems}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {categoryItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-2.5 rounded-2xl border border-[#E8DFD1] bg-white p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-2.5"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <DishVisual
                            preset={item.imagePreset}
                            imageUrl={item.imageUrl}
                            alt={item.name}
                            className="h-14 w-16 shrink-0 rounded-xl"
                            iconClassName="h-5 w-5"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[13.5px] font-semibold text-[#24160F]">
                                {item.name}
                              </span>
                              {item.featured && (
                                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B0843B]" />
                              )}
                            </div>
                            {item.description && (
                              <p className="truncate text-[12px] text-[#7D6A59]">
                                {item.description}
                              </p>
                            )}
                            <div
                              dir="ltr"
                              className="mt-0.5 inline-block font-mono-nums text-[12.5px] font-semibold text-[#9B6F29] tabular-nums"
                            >
                              {formatPrice(item.price, menu.currency)}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#F1E9DC] pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.available}
                            aria-label={`${dict.editor.available} ${item.name}`}
                            onClick={() => handleToggleAvailable(item.id)}
                            className={`relative h-6 w-11 rounded-full transition-colors ${
                              item.available ? 'bg-[#B0843B]' : 'bg-[#D5C9BA]'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all ${
                                item.available ? 'start-5.5' : 'start-0.5'
                              }`}
                            />
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditItemForm(item)}
                              aria-label={`${dict.common.edit} ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6C5A4C] hover:bg-[#F3ECE1]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              aria-label={`${dict.common.delete} ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8F7C6B] hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {THEME_LIST.map((theme) => {
                  const unlocked = isThemeUnlocked(planId, theme.id);
                  const active = menu.themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleSelectTheme(theme.id)}
                      className={`overflow-hidden rounded-2xl border-2 text-start transition-all ${
                        active
                          ? 'border-[#B0843B] bg-white shadow-xs'
                          : 'border-[#E6DCCD] bg-white hover:border-[#C9B390]'
                      }`}
                    >
                      <div
                        className="relative h-24 w-full"
                        style={{ background: theme.previewGradient }}
                      >
                        {active && (
                          <span className="absolute end-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#B0843B] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                        {!unlocked && (
                          <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#FAF0DD]">
                            <Lock className="h-3 w-3" />
                            {dict.design.proRequired}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5">
                        <div className="font-semibold text-[#24160F]">
                          {language === 'ckb' ? theme.nameKu : theme.nameEn}
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#7D6A59]">
                          {language === 'ckb' ? theme.descriptionKu : theme.descriptionEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Layout, Header, and Card Style Controls inside Editor */}
              <div className="space-y-4 border-t border-[#E6DCCD] pt-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                    <span>{dict.design.layoutStyle}</span>
                    <select
                      value={menu.designOptions?.layoutStyle ?? 'list'}
                      onChange={(e) => {
                        onUpdateMenu({
                          ...menu,
                          designOptions: {
                            ...(menu.designOptions ?? {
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
                            }),
                            layoutStyle: e.target.value as 'list' | 'grid' | 'editorial' | 'showcase',
                          },
                          updatedAt: new Date().toISOString(),
                        });
                        flashSaved();
                      }}
                      className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2 text-[12.5px]"
                    >
                      <option value="list">{dict.design.layoutList}</option>
                      <option value="grid">{dict.design.layoutGrid}</option>
                      <option value="showcase">{dict.design.layoutShowcase}</option>
                      <option value="editorial">{dict.design.layoutEditorial}</option>
                    </select>
                  </label>

                  <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                    <span>{dict.design.headerStyle}</span>
                    <select
                      value={menu.designOptions?.headerStyle ?? 'hero'}
                      onChange={(e) => {
                        onUpdateMenu({
                          ...menu,
                          designOptions: {
                            ...(menu.designOptions ?? {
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
                            }),
                            headerStyle: e.target.value as 'hero' | 'compact' | 'centered_crest',
                          },
                          updatedAt: new Date().toISOString(),
                        });
                        flashSaved();
                      }}
                      className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2 text-[12.5px]"
                    >
                      <option value="hero">{dict.design.headerHero}</option>
                      <option value="compact">{dict.design.headerCompact}</option>
                      <option value="centered_crest">{dict.design.headerCrest}</option>
                    </select>
                  </label>

                  <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                    <span>{dict.design.cardStyle}</span>
                    <select
                      value={menu.designOptions?.cardStyle ?? 'bordered'}
                      onChange={(e) => {
                        onUpdateMenu({
                          ...menu,
                          designOptions: {
                            ...(menu.designOptions ?? {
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
                            }),
                            cardStyle: e.target.value as 'bordered' | 'elevated' | 'minimal',
                          },
                          updatedAt: new Date().toISOString(),
                        });
                        flashSaved();
                      }}
                      className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2 text-[12.5px]"
                    >
                      <option value="bordered">{dict.design.cardBordered}</option>
                      <option value="elevated">{dict.design.cardElevated}</option>
                      <option value="minimal">{dict.design.cardMinimal}</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'publish' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E6DCCD] bg-white p-5">
                <div className="text-[14px] font-semibold text-[#24160F]">
                  {dict.table.status}:{' '}
                  <span
                    className={
                      menu.status === 'published' ? 'text-[#2C6B46]' : 'text-[#9C6B16]'
                    }
                  >
                    {menu.status === 'published' ? dict.status.published : dict.status.draft}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#6C5A4C]">
                  {language === 'ckb'
                    ? 'کاتێک مێنووەکە بڵاودەکەیتەوە، هەر کڕیارێک بە سکانکردنی کۆدی QR دەتوانێت ڕاستەوخۆ لە مۆبایلەکەی بیبینێت.'
                    : 'Once published, guests scanning your QR code can immediately browse this menu on their phones.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMenu({
                        ...menu,
                        status: menu.status === 'published' ? 'draft' : 'published',
                        updatedAt: new Date().toISOString(),
                      });
                      flashSaved();
                    }}
                    className="btn-brass rounded-xl px-5 py-2.5 text-[13px] font-semibold"
                  >
                    {menu.status === 'published'
                      ? dict.editor.unpublishMenu
                      : dict.editor.publishMenu}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCustomerView(menu)}
                    className="rounded-xl border border-[#D5C5AD] bg-[#FCF9F4] px-5 py-2.5 text-[13px] font-medium text-[#24160F] hover:bg-[#EFE6D8]"
                  >
                    {dict.openCustomerView}
                  </button>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E6DCCD] bg-white p-4 text-[12.5px] text-[#6C5A4C]">
                <div className="font-medium text-[#24160F]">{dict.editor.slug}</div>
                <div className="mt-1 break-all font-mono-nums text-[#8B6324]" dir="ltr">
                  {typeof window !== 'undefined'
                    ? `${window.location.origin}/?menu=${menu.slug}`
                    : `/?menu=${menu.slug}`}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live mobile mockup */}
        <aside className="w-full rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 xl:sticky xl:top-20">
          <div className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-[#24160F]">
            <Eye className="h-4 w-4 text-[#A67B35]" />
            <span>{dict.livePreview}</span>
          </div>
          <MobileMenuPreview
            menu={menu}
            compact
            showWatermark={!limits.removeWatermark}
          />
        </aside>
      </div>
    </div>
  );
}
