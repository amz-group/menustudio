import { useEffect, useState } from 'react';
import { Check, Globe, Lock, X } from 'lucide-react';
import type {
  AppLanguage,
  BusinessType,
  CurrencyCode,
  DigitalMenu,
  ImagePreset,
  LocalizedLabelTranslation,
  MenuLanguage,
  MenuThemeId,
  PlanId,
} from '../types';
import { getDict } from '../utils/i18n';
import {
  getMenuLanguageConfig,
  MENU_LANGUAGES,
  toggleEnabledMenuLanguage,
} from '../utils/menuLanguages';
import { isMenuLanguageUnlocked, isThemeUnlocked, slugifyMenuName } from '../utils/plans';
import { DEFAULT_DESIGN_OPTIONS } from '../utils/designOptions';
import { getThemeConfig, THEME_LIST } from '../utils/themes';

interface CreateMenuModalProps {
  open: boolean;
  language: AppLanguage;
  planId: PlanId;
  ownerId: string;
  onClose: () => void;
  onCreate: (menu: DigitalMenu) => void;
  onUpgradePrompt: () => void;
}

export function CreateMenuModal({
  open,
  language,
  planId,
  ownerId,
  onClose,
  onCreate,
  onUpgradePrompt,
}: CreateMenuModalProps) {
  const dict = getDict(language);
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('restaurant');
  const [currency, setCurrency] = useState<CurrencyCode>('IQD');
  const [primaryLanguage, setPrimaryLanguage] = useState<MenuLanguage>('ckb');
  const [enabledLanguages, setEnabledLanguages] = useState<MenuLanguage[]>(['ckb']);
  const [themeId, setThemeId] = useState<MenuThemeId>('classic_luxury');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const filtered = enabledLanguages.filter((c) => isMenuLanguageUnlocked(planId, c));
    if (filtered.length === 0) {
      setPrimaryLanguage('ckb');
      setEnabledLanguages(['ckb']);
    } else if (filtered.length !== enabledLanguages.length) {
      setEnabledLanguages(filtered);
      if (!filtered.includes(primaryLanguage)) {
        setPrimaryLanguage(filtered[0]);
      }
    }
  }, [open, planId, enabledLanguages, primaryLanguage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleToggleLanguage = (code: MenuLanguage) => {
    if (!isMenuLanguageUnlocked(planId, code)) {
      onUpgradePrompt();
      return;
    }
    const next = toggleEnabledMenuLanguage(primaryLanguage, enabledLanguages, code);
    setPrimaryLanguage(next.primary);
    setEnabledLanguages(next.enabled);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(language === 'ckb' ? 'تکایە ناوی مێنوو بنووسە' : 'Please enter a menu name');
      return;
    }
    const safeEnabled = enabledLanguages.filter((c) => isMenuLanguageUnlocked(planId, c));
    const finalEnabled: MenuLanguage[] = safeEnabled.length > 0 ? safeEnabled : ['ckb'];
    const safePrimary: MenuLanguage = finalEnabled.includes(primaryLanguage)
      ? primaryLanguage
      : finalEnabled[0];
    const primaryConfig = getMenuLanguageConfig(safePrimary);
    const now = new Date().toISOString();
    const menuId = `menu-${Date.now().toString(36)}`;
    const catId = `cat-${Date.now().toString(36)}`;
    const coverPreset: ImagePreset =
      businessType === 'cafe' ? 'cappuccino' : businessType === 'sweets' ? 'baklava' : 'steak';
    const defaultCatName = primaryConfig.labels.defaultCategories[businessType];

    // Pre-populate starter category translations for every extra enabled language
    const starterCatTranslations: Partial<Record<MenuLanguage, LocalizedLabelTranslation>> = {};
    for (const langCode of finalEnabled) {
      if (langCode === safePrimary) continue;
      starterCatTranslations[langCode] = {
        name: getMenuLanguageConfig(langCode).labels.defaultCategories[businessType],
      };
    }

    const resolvedThemeId: MenuThemeId = isThemeUnlocked(planId, themeId)
      ? themeId
      : 'classic_luxury';
    const themePreset = getThemeConfig(resolvedThemeId).recommended;

    const newMenu: DigitalMenu = {
      id: menuId,
      ownerId,
      slug: slugifyMenuName(name, businessType),
      name: name.trim().slice(0, 100),
      subtitle: subtitle.trim().slice(0, 180),
      businessType,
      themeId: resolvedThemeId,
      designOptions: {
        ...DEFAULT_DESIGN_OPTIONS,
        ...themePreset,
      },
      currency,
      language: safePrimary,
      enabledLanguages: finalEnabled,
      translations: {},
      status: 'draft',
      coverPreset,
      views: 0,
      itemCount: 0,
      createdAt: now,
      updatedAt: now,
      categories: [
        {
          id: catId,
          ownerId,
          menuId,
          name: defaultCatName,
          translations: starterCatTranslations,
          iconKey:
            businessType === 'cafe'
              ? 'coffee'
              : businessType === 'sweets'
              ? 'cake'
              : 'utensils',
          sortOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
      ],
      items: [],
    };
    onCreate(newMenu);
    setName('');
    setSubtitle('');
    setPrimaryLanguage('ckb');
    setEnabledLanguages(['ckb']);
    setError('');
    onClose();
  };

  const getTierBadgeLabel = (requiredPlan: PlanId): string => {
    if (requiredPlan === 'pro') {
      return language === 'ckb' ? 'پڕۆ' : 'Pro';
    }
    if (requiredPlan === 'business') {
      return language === 'ckb' ? 'بزنس' : 'Business';
    }
    return language === 'ckb' ? 'خۆڕایی' : 'Free';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-menu-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id="create-menu-title" className="text-[18px] font-bold text-[#24160F] sm:text-[19px]">
            {dict.addMenu}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6C5A4C] hover:bg-[#EFE6D8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
            <span>{dict.editor.menuName}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                language === 'ckb' ? 'بۆ نموونە: کافی گوڵان' : 'e.g., Gulan Specialty Cafe'
              }
              className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[14px] text-[#24160F] focus:border-[#B0843B] focus:outline-none sm:text-[13.5px]"
            />
          </label>

          <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
            <span>{dict.editor.subtitle}</span>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[14px] text-[#24160F] focus:border-[#B0843B] focus:outline-none sm:text-[13.5px]"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span>{dict.table.type}</span>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px]"
              >
                <option value="restaurant">{dict.businessTypes.restaurant}</option>
                <option value="cafe">{dict.businessTypes.cafe}</option>
                <option value="sweets">{dict.businessTypes.sweets}</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span>{dict.editor.currency}</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px]"
              >
                <option value="IQD">IQD</option>
                <option value="USD">USD</option>
              </select>
            </label>
          </div>

          {/* Multi-select Plan-gated Menu Languages */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5A483B]">
                <Globe className="h-3.5 w-3.5 text-[#A67B35]" />
                {dict.editor.language} ({enabledLanguages.length})
              </span>
              <span className="text-[11px] text-[#8A7562]">
                {language === 'ckb'
                  ? 'دەتوانیت چەند زمانێک چالاک بکەیت بۆ کڕیار'
                  : 'Enable multiple options for guests to switch'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MENU_LANGUAGES.map((item) => {
                const unlocked = isMenuLanguageUnlocked(planId, item.code);
                const active = enabledLanguages.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleLanguage(item.code)}
                    className={`flex flex-col justify-between rounded-xl border px-2.5 py-2 text-start transition-all ${
                      active
                        ? 'border-[#B0843B] bg-[#FBF4E6] text-[#24160F] shadow-2xs'
                        : unlocked
                        ? 'border-[#E6DCCD] bg-white text-[#24160F] hover:border-[#C9B390]'
                        : 'border-[#EAE1D3] bg-[#F6F1E9] text-[#7D6A59] hover:border-[#C9B390]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[12px] font-semibold">
                        {item.shortName}
                      </span>
                      {active ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#B0843B] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : !unlocked ? (
                        <Lock className="h-3 w-3 shrink-0 text-[#A08669]" />
                      ) : null}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                      <span className="truncate text-[#8A7562]">
                        {language === 'ckb' ? item.nameKu : item.nameEn}
                      </span>
                      {!unlocked && (
                        <span className="shrink-0 font-semibold text-[#9C6B16]">
                          {getTierBadgeLabel(item.requiredPlan)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            {enabledLanguages.length > 1 && (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#E6DCCD] bg-white px-3 py-2 text-[12px]">
                <span className="font-medium text-[#5A483B]">
                  {language === 'ckb' ? 'زمانی سەرەکی (پێشەکی):' : 'Default opening language:'}
                </span>
                <select
                  value={primaryLanguage}
                  onChange={(e) => setPrimaryLanguage(e.target.value as MenuLanguage)}
                  className="rounded-lg border border-[#D9CBB6] bg-[#FCF9F4] px-2.5 py-1 text-[12px] font-semibold text-[#24160F]"
                >
                  {enabledLanguages.map((code) => {
                    const cfg = getMenuLanguageConfig(code);
                    return (
                      <option key={code} value={code}>
                        {cfg.nativeName}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 text-[12.5px] font-medium text-[#5A483B]">
              {dict.design.themesTab}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {THEME_LIST.map((theme) => {
                const unlocked = isThemeUnlocked(planId, theme.id);
                const active = themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      if (!unlocked) {
                        onUpgradePrompt();
                        return;
                      }
                      setThemeId(theme.id);
                    }}
                    className={`overflow-hidden rounded-xl border-2 text-start transition-all ${
                      active ? 'border-[#B0843B]' : 'border-[#E6DCCD]'
                    }`}
                  >
                    <div
                      className="relative h-10 w-full"
                      style={{ background: theme.previewGradient }}
                    >
                      {!unlocked && (
                        <span className="absolute end-1.5 top-1.5 rounded bg-black/55 p-0.5 text-white">
                          <Lock className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="truncate bg-white px-2 py-1.5 text-[11px] font-medium text-[#24160F]">
                      {language === 'ckb' ? theme.nameKu : theme.nameEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-[12.5px] font-medium text-red-700">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D9CBB6] px-4 py-2.5 text-[13px] font-medium text-[#5A483B] hover:bg-[#EFE6D8]"
            >
              {dict.common.cancel}
            </button>
            <button
              type="submit"
              className="btn-brass rounded-xl px-5 py-2.5 text-[13px] font-semibold"
            >
              {dict.common.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
