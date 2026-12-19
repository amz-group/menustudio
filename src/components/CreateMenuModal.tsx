import { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import type {
  AppLanguage,
  BusinessType,
  CurrencyCode,
  DigitalMenu,
  ImagePreset,
  MenuThemeId,
  PlanId,
} from '../types';
import { getDict } from '../utils/i18n';
import { isThemeUnlocked, slugifyMenuName } from '../utils/plans';
import { THEME_LIST } from '../utils/themes';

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
  const [themeId, setThemeId] = useState<MenuThemeId>('classic_luxury');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(language === 'ckb' ? 'تکایە ناوی مێنوو بنووسە' : 'Please enter a menu name');
      return;
    }
    const now = new Date().toISOString();
    const menuId = `menu-${Date.now().toString(36)}`;
    const catId = `cat-${Date.now().toString(36)}`;
    const coverPreset: ImagePreset =
      businessType === 'cafe' ? 'cappuccino' : businessType === 'sweets' ? 'baklava' : 'steak';
    const defaultCatName =
      businessType === 'cafe'
        ? language === 'ckb'
          ? 'قاوە و خواردنەوەکان'
          : 'Coffee & Drinks'
        : businessType === 'sweets'
        ? language === 'ckb'
          ? 'شیرینەمەنییەکان'
          : 'Desserts & Pastries'
        : language === 'ckb'
        ? 'خواردنە سەرەکییەکان'
        : 'Main Dishes';

    const newMenu: DigitalMenu = {
      id: menuId,
      ownerId,
      slug: slugifyMenuName(name, businessType),
      name: name.trim().slice(0, 100),
      subtitle: subtitle.trim().slice(0, 180),
      businessType,
      themeId: isThemeUnlocked(planId, themeId) ? themeId : 'classic_luxury',
      currency,
      language,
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
    setError('');
    onClose();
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
