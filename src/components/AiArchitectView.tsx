import { useState } from 'react';
import { AlertCircle, Loader2, Plus, Sparkles } from 'lucide-react';
import type {
  AiMenuSuggestion,
  AppLanguage,
  BusinessType,
  CurrencyCode,
  DigitalMenu,
  PlanId,
} from '../types';
import { getDict } from '../utils/i18n';
import { formatPrice, isThemeUnlocked, slugifyMenuName } from '../utils/plans';
import { DishVisual } from './DishVisual';

interface AiArchitectViewProps {
  language: AppLanguage;
  planId: PlanId;
  ownerId: string;
  currency: CurrencyCode;
  onApplyMenu: (menu: DigitalMenu) => void;
}

export function AiArchitectView({
  language,
  planId,
  ownerId,
  currency,
  onApplyMenu,
}: AiArchitectViewProps) {
  const dict = getDict(language);
  const [venueType, setVenueType] = useState<BusinessType>('restaurant');
  const [concept, setConcept] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestion, setSuggestion] = useState<AiMenuSuggestion | null>(null);
  const [reasoningSummary, setReasoningSummary] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (concept.trim().length < 4) {
      setError(
        language === 'ckb'
          ? 'تکایە وەسفێکی کورتی شوێنەکەت بنووسە.'
          : 'Please enter a short description of your venue concept.'
      );
      return;
    }
    setLoading(true);
    setError('');
    setSuggestion(null);
    setReasoningSummary('');

    try {
      const response = await fetch('/api/ai/menu-architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessType: venueType,
          concept: concept.trim(),
          language,
          currency,
          itemCount: 6,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not generate menu concept.');
        return;
      }
      setSuggestion(data.suggestion);
      setReasoningSummary(data.reasoningSummary || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error calling AI architect.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyBlueprint = () => {
    if (!suggestion) return;
    const now = new Date().toISOString();
    const menuId = `menu-${Date.now().toString(36)}`;
    const safeTheme = isThemeUnlocked(planId, suggestion.recommendedTheme)
      ? suggestion.recommendedTheme
      : 'classic_luxury';

    const categories = suggestion.categories.map((cat, idx) => ({
      id: `cat-${Date.now().toString(36)}-${idx}`,
      ownerId,
      menuId,
      name: cat.name.slice(0, 80),
      iconKey: cat.iconKey,
      sortOrder: idx,
      createdAt: now,
      updatedAt: now,
    }));

    const items = suggestion.categories.flatMap((cat, cIdx) =>
      cat.items.map((it, iIdx) => ({
        id: `item-${Date.now().toString(36)}-${cIdx}-${iIdx}`,
        ownerId,
        menuId,
        categoryId: categories[cIdx].id,
        name: it.name.slice(0, 100),
        description: it.description.slice(0, 240),
        price: Math.max(0, Number(it.price) || 0),
        imagePreset: it.imagePreset,
        available: true,
        featured: Boolean(it.featured),
        sortOrder: iIdx,
        createdAt: now,
        updatedAt: now,
      }))
    );

    const coverPreset =
      items[0]?.imagePreset ||
      (venueType === 'cafe' ? 'cappuccino' : venueType === 'sweets' ? 'baklava' : 'steak');

    onApplyMenu({
      id: menuId,
      ownerId,
      slug: slugifyMenuName(suggestion.menuTitle, venueType),
      name: suggestion.menuTitle.slice(0, 100),
      subtitle: suggestion.menuSubtitle.slice(0, 180),
      businessType: venueType,
      themeId: safeTheme,
      currency,
      language,
      status: 'draft',
      coverPreset,
      views: 0,
      itemCount: items.length,
      createdAt: now,
      updatedAt: now,
      categories,
      items,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#24160F]">{dict.ai.title}</h1>
        <p className="mt-0.5 max-w-2xl text-[13.5px] text-[#6C5A4C]">{dict.ai.subtitle}</p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          {(['restaurant', 'cafe', 'sweets'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setVenueType(type)}
              className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
                venueType === type
                  ? 'border-[#B0843B] bg-[#F1E4CF] text-[#24160F]'
                  : 'border-[#E6DCCD] bg-white text-[#6C5A4C] hover:bg-[#F5EFE6]'
              }`}
            >
              {dict.businessTypes[type]}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
          <span>{dict.ai.conceptLabel}</span>
          <textarea
            rows={3}
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder={dict.ai.conceptPlaceholder}
            className="w-full rounded-xl border border-[#D9CBB6] bg-white p-3.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { type: 'restaurant' as const, label: dict.ai.samplePromptRestaurant },
            { type: 'cafe' as const, label: dict.ai.samplePromptCafe },
            { type: 'sweets' as const, label: dict.ai.samplePromptSweets },
          ].map((sample) => (
            <button
              key={sample.type}
              type="button"
              onClick={() => {
                setVenueType(sample.type);
                setConcept(sample.label);
              }}
              className="rounded-lg border border-[#E6DCCD] bg-white px-2.5 py-1 text-[11.5px] text-[#6C5A4C] hover:border-[#C9B390] hover:text-[#24160F]"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="btn-brass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13.5px] font-semibold disabled:opacity-65"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{loading ? dict.ai.generating : dict.ai.generateBtn}</span>
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-[13px] text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          <div className="min-w-0 break-words">{error}</div>
        </div>
      )}

      {suggestion && (
        <div className="space-y-4 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5">
          <div className="flex flex-col gap-3 border-b border-[#EAE0D1] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[19px] font-bold text-[#24160F]">{suggestion.menuTitle}</h2>
              <p className="text-[13px] text-[#6C5A4C]">{suggestion.menuSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={handleApplyBlueprint}
              className="btn-brass inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{dict.ai.applyAsMenu}</span>
            </button>
          </div>

          <div className="rounded-xl border border-[#E6DCCD] bg-white p-4 text-[13px] text-[#4A382C]">
            <div className="font-semibold text-[#24160F]">{dict.ai.strategyTitle}</div>
            <p className="mt-1 leading-relaxed">{suggestion.strategyNote}</p>
          </div>

          {reasoningSummary && (
            <div className="rounded-xl border border-[#E6DCCD] bg-[#F5EFE6] p-4 text-[12px] text-[#5A483B]">
              <div className="font-semibold text-[#24160F]">{dict.ai.thinkingSummary}</div>
              <p className="mt-1 whitespace-pre-line leading-relaxed">{reasoningSummary}</p>
            </div>
          )}

          <div className="space-y-4">
            {suggestion.categories.map((cat) => (
              <div key={cat.name}>
                <h3 className="mb-2 text-[14.5px] font-semibold text-[#24160F]">{cat.name}</h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {cat.items.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-3 rounded-xl border border-[#E8DFD1] bg-white p-3"
                    >
                      <DishVisual
                        preset={item.imagePreset}
                        alt={item.name}
                        className="h-12 w-14 shrink-0 rounded-lg"
                        iconClassName="h-5 w-5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-[#24160F]">
                          {item.name}
                        </div>
                        <p className="line-clamp-1 text-[11.5px] text-[#7D6A59]">
                          {item.description}
                        </p>
                        <div className="mt-0.5 font-mono-nums text-[12px] font-semibold text-[#9B6F29] tabular-nums">
                          {formatPrice(item.price, currency)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
