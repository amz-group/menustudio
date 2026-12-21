import { useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Globe,
  KeyRound,
  LogOut,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  CurrencyCode,
  PaidPlanId,
  PlanId,
  WorkspaceProfile,
} from '../types';
import { getDict } from '../utils/i18n';
import { maskLicenseKey, normalizeLicenseKey, type RedeemFailureReason } from '../utils/licenses';
import { PLAN_DEFINITIONS, formatPrice } from '../utils/plans';
import { THEME_LIST } from '../utils/themes';

export interface RedeemResult {
  ok: boolean;
  reason?: RedeemFailureReason;
  plan?: PaidPlanId;
}

interface PlansSettingsViewProps {
  profile: WorkspaceProfile;
  menuCount: number;
  userEmail?: string | null;
  onUpdatePreferences: (
    partial: Pick<Partial<WorkspaceProfile>, 'businessName' | 'language' | 'currency'>
  ) => void;
  onDowngradeToFree: () => Promise<void>;
  onRedeemKey: (rawCode: string) => Promise<RedeemResult>;
  onSignOut: () => void;
}

function formatDateShort(iso?: string): string {
  if (!iso || iso === 'lifetime') return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

const SALES_PHONE_DISPLAY = '0751 532 9774';
const SALES_TEL_HREF = 'tel:+9647515329774';
const SALES_WHATSAPP_NUMBER = '9647515329774';

function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SALES_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function PlansSettingsView({
  profile,
  menuCount,
  userEmail,
  onUpdatePreferences,
  onDowngradeToFree,
  onRedeemKey,
  onSignOut,
}: PlansSettingsViewProps) {
  const dict = getDict(profile.language);
  const isCkb = profile.language === 'ckb';
  const plans: PlanId[] = ['free', 'pro', 'business'];

  const keyInputRef = useRef<HTMLInputElement | null>(null);
  const activationSectionRef = useRef<HTMLElement | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [redeemFeedback, setRedeemFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(SALES_PHONE_DISPLAY);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const generalOrderUrl = buildWhatsAppUrl(
    isCkb
      ? `سڵاو، دەمەوێت پاکێجێک بکڕم لە KRD Menu Studio (${userEmail ?? profile.businessName}).`
      : `Hello, I would like to purchase a plan for KRD Menu Studio (${userEmail ?? profile.businessName}).`
  );

  const focusKeyActivation = () => {
    activationSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      keyInputRef.current?.focus();
    }, 260);
  };

  const handleRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (redeemLoading) return;
    setRedeemFeedback(null);
    setRedeemLoading(true);
    try {
      const result = await onRedeemKey(keyInput);
      if (result.ok) {
        setKeyInput('');
        const planName = result.plan ? dict.plans[result.plan] : '';
        setRedeemFeedback({
          type: 'success',
          message: `${dict.licensing.successActivated} (${planName})`,
        });
      } else {
        const msgMap: Record<RedeemFailureReason, string> = {
          invalid_format: dict.licensing.errorInvalidFormat,
          not_found: dict.licensing.errorNotFound,
          already_used: dict.licensing.errorAlreadyUsed,
          revoked: dict.licensing.errorRevoked,
        };
        setRedeemFeedback({
          type: 'error',
          message: msgMap[result.reason ?? 'not_found'],
        });
      }
    } finally {
      setRedeemLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#24160F]">{dict.nav.settings}</h1>
        <p className="mt-0.5 text-[13px] text-[#6C5A4C]">
          {dict.plans.activeLabel}: <strong>{dict.plans[profile.plan]}</strong> ·{' '}
          <span dir="ltr" className="inline-block font-mono-nums tabular-nums">
            {menuCount} / {PLAN_DEFINITIONS[profile.plan].maxMenus}
          </span>{' '}
          {dict.kpis.activeMenus}
        </p>
      </div>

      {/* Activation Key Redemption + Active License Certificate */}
      <section
        ref={activationSectionRef}
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="rounded-2xl border border-[#DFC9A4] bg-[#FCF9F4] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#21130C] text-[#DFB86B]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-[#24160F]">
                {dict.licensing.sectionTitle}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6C5A4C]">
                {dict.licensing.sectionSubtitle}
              </p>
            </div>
          </div>

          <form onSubmit={handleRedeemSubmit} className="mt-5 space-y-3">
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span>{dict.licensing.keyInputLabel}</span>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  ref={keyInputRef}
                  type="text"
                  dir="ltr"
                  value={keyInput}
                  onChange={(e) => {
                    setKeyInput(normalizeLicenseKey(e.target.value));
                    if (redeemFeedback) setRedeemFeedback(null);
                  }}
                  placeholder={dict.licensing.keyPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={17}
                  className="min-w-0 w-full flex-1 rounded-xl border border-[#D4C2A8] bg-white px-4 py-2.5 font-mono text-[14px] font-semibold tracking-wider text-[#24160F] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#A49382] focus:border-[#B0843B] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={redeemLoading || !keyInput.trim()}
                  className="btn-brass inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-semibold whitespace-nowrap disabled:opacity-55 sm:w-auto"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {redeemLoading ? dict.licensing.activating : dict.licensing.activateBtn}
                  </span>
                </button>
              </div>
            </label>

            {redeemFeedback && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[13px] font-medium ${
                  redeemFeedback.type === 'success'
                    ? 'border-[#B9D8C4] bg-[#EEF7F1] text-[#225838]'
                    : 'border-[#E6C0BC] bg-[#FDF1F0] text-[#8E2A22]'
                }`}
              >
                {redeemFeedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <X className="h-4 w-4 shrink-0" />
                )}
                <span>{redeemFeedback.message}</span>
              </div>
            )}

            <p className="pt-1 text-[12px] text-[#7D6A59]">{dict.licensing.paymentHowTo}</p>
          </form>
        </div>

        {/* Right card: Active License Certificate OR Payment Guide */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#B0843B]/60 bg-[#21130C] p-5 text-[#FAF3E6] sm:p-6 lg:col-span-5">
          {profile.plan !== 'free' ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold tracking-wide text-[#DFB86B] uppercase">
                    {dict.licensing.activeLicenseTitle}
                  </span>
                  <Crown className="h-4 w-4 text-[#DFB86B]" />
                </div>
                <h3 className="mt-2 font-serif-luxury text-[22px] font-bold text-[#FAF3E6]">
                  {dict.plans[profile.plan]}
                </h3>

                <dl className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-[12.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#C8B293]">{dict.licensing.licenseKeyLabel}</dt>
                    <dd
                      dir="ltr"
                      className="inline-block font-mono text-[12.5px] font-semibold tracking-wider text-[#F4D898]"
                    >
                      {profile.activeLicenseKey
                        ? maskLicenseKey(profile.activeLicenseKey)
                        : 'KRD-••••-••••'}
                    </dd>
                  </div>
                  {profile.licenseActivatedAt && (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#C8B293]">{dict.licensing.activatedOnLabel}</dt>
                      <dd dir="ltr" className="inline-block font-mono-nums tabular-nums">
                        {formatDateShort(profile.licenseActivatedAt)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#C8B293]">{dict.licensing.expiresOnLabel}</dt>
                    <dd dir="ltr" className="inline-block font-mono-nums tabular-nums text-[#E5D3B3]">
                      {!profile.licenseExpiresAt || profile.licenseExpiresAt === 'lifetime'
                        ? dict.licensing.lifetimeLabel
                        : formatDateShort(profile.licenseExpiresAt)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between gap-2 text-[12px] text-[#D8C7B0]">
                  <span>
                    {isCkb ? 'بۆ نوێکردنەوە یان بەرزکردنەوەی پاکێج:' : 'Renew or upgrade via:'}
                  </span>
                  <a
                    href={generalOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#F4D898] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{SALES_PHONE_DISPLAY}</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => void onDowngradeToFree()}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-2 text-[12.5px] font-medium text-[#E5D3B3] transition-colors hover:bg-white/10"
                >
                  {dict.licensing.switchToFree}
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#DFB86B]">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-[12px] font-semibold">
                    {isCkb ? 'چۆنیەتی کڕین و چالاککردنی پاکێج' : 'How to Buy & Activate a Package'}
                  </span>
                </div>
                <ol className="mt-4 space-y-2.5 text-[12.5px] leading-relaxed text-[#E7D8C3]">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B0843B]/25 font-mono-nums text-[11px] font-bold text-[#F0CE84]">
                      1
                    </span>
                    <span>
                      {isCkb
                        ? 'پاکێجی پڕۆ یان بزنس هەڵبژێرە و پەیوەندیمان پێوە بکە.'
                        : 'Choose Pro or Business and contact us directly.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B0843B]/25 font-mono-nums text-[11px] font-bold text-[#F0CE84]">
                      2
                    </span>
                    <span>
                      {isCkb
                        ? 'پارەدان لە ڕێگەی FIB یان FastPay ئەنجام بدە و کلیلی تایبەت وەربگرە.'
                        : 'Pay via FIB or FastPay to receive your unique activation key.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B0843B]/25 font-mono-nums text-[11px] font-bold text-[#F0CE84]">
                      3
                    </span>
                    <span>
                      {isCkb
                        ? 'کلیلەکە لە خانەی تەنیشت بنووسە — پاکێجەکەت یەکسەر چالاک دەبێت.'
                        : 'Enter the key on the left — your upgraded limits unlock immediately.'}
                    </span>
                  </li>
                </ol>
              </div>

              {/* Direct Package Purchase Contact Card */}
              <div className="mt-5 rounded-xl border border-[#DFB86B]/35 bg-white/6 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[#D8C7B0]">
                    {isCkb
                      ? 'ژمارەی کڕینی پاکێج (واتسئاپ و هەموو ئەپەکان):'
                      : 'Package Purchase (WhatsApp & all apps):'}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="inline-block font-mono text-[17px] font-bold tracking-wider text-[#F4D898] tabular-nums"
                  >
                    {SALES_PHONE_DISPLAY}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyPhone()}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-medium text-[#FAF0DD] hover:bg-white/15"
                  >
                    {copiedPhone ? (
                      <Check className="h-3 w-3 text-[#8DD4A6]" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#DFB86B]" />
                    )}
                    <span>
                      {copiedPhone
                        ? isCkb
                          ? 'کۆپی کرا'
                          : 'Copied'
                        : isCkb
                        ? 'کۆپی'
                        : 'Copy'}
                    </span>
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#C8B293]">
                  {isCkb
                    ? 'چالاکە لەسەر واتسئاپ، ڤایبەر، تێلیگرام، FastPay و FIB'
                    : 'Available on WhatsApp, Viber, Telegram, FastPay & FIB'}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a
                    href={generalOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-brass inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-semibold"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{isCkb ? 'واتسئاپ' : 'WhatsApp'}</span>
                  </a>
                  <a
                    href={SALES_TEL_HREF}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DFB86B]/40 bg-white/8 px-3 py-2 text-[12px] font-medium text-[#FAF0DD] transition-colors hover:bg-white/15"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#DFB86B]" />
                    <span>{isCkb ? 'پەیوەندی' : 'Call'}</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Pricing & Free Limit Matrix */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {plans.map((planKey) => {
          const def = PLAN_DEFINITIONS[planKey];
          const isCurrent = profile.plan === planKey;
          const isFeatured = planKey === 'pro';

          return (
            <div
              key={planKey}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                isFeatured
                  ? 'border-[#B0843B] bg-[#21130C] text-[#FAF3E6] shadow-sm'
                  : isCurrent
                  ? 'border-[#B0843B] bg-[#FCF9F4] text-[#24160F]'
                  : 'border-[#E6DCCD] bg-[#FCF9F4] text-[#24160F]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown
                      className={`h-4 w-4 ${isFeatured ? 'text-[#DFB86B]' : 'text-[#A67B35]'}`}
                    />
                    <h2 className="text-[16px] font-bold">{dict.plans[planKey]}</h2>
                  </div>
                  {isCurrent && (
                    <span
                      className={`text-[11.5px] font-semibold ${
                        isFeatured ? 'text-[#E3C17C]' : 'text-[#2C6B46]'
                      }`}
                    >
                      {dict.plans.currentPlan}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                  <span
                    dir="ltr"
                    className="inline-block font-mono-nums text-[24px] font-bold tabular-nums sm:text-[28px]"
                  >
                    {def.priceMonthlyUsd === 0
                      ? '$0'
                      : profile.currency === 'IQD'
                      ? formatPrice(def.priceMonthlyIqd, 'IQD')
                      : formatPrice(def.priceMonthlyUsd, 'USD')}
                  </span>
                  <span
                    className={`text-[12px] ${
                      isFeatured ? 'text-[#C8B293]' : 'text-[#7D6A59]'
                    }`}
                  >
                    {def.priceMonthlyUsd === 0 ? dict.plans.freeForever : dict.plans.perMonth}
                  </span>
                </div>

                <ul className="mt-5 space-y-2.5 text-[12.5px]">
                  <li className="flex items-center justify-between gap-2">
                    <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                      {dict.plans.menusLimit}
                    </span>
                    <span className="font-mono-nums font-semibold tabular-nums">
                      {def.maxMenus}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                      {dict.plans.categoriesLimit}
                    </span>
                    <span className="font-mono-nums font-semibold tabular-nums">
                      {def.maxCategoriesPerMenu}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                      {dict.plans.itemsLimit}
                    </span>
                    <span className="font-mono-nums font-semibold tabular-nums">
                      {def.maxItemsPerMenu}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                      {dict.plans.themesLimit}
                    </span>
                    <span dir="ltr" className="inline-block font-mono-nums font-semibold tabular-nums">
                      {def.allowedThemes.length} / {THEME_LIST.length}
                    </span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                      {dict.plans.menuLanguagesLimit}
                    </span>
                    <span className="text-end font-semibold">
                      {planKey === 'free'
                        ? isCkb
                          ? 'کوردی سۆرانی'
                          : 'Kurdish (Sorani)'
                        : planKey === 'pro'
                        ? isCkb
                          ? 'کوردی · عەرەبی · ئینگلیزی'
                          : 'Kurdish · Arabic · English'
                        : isCkb
                        ? `هەموو زمانەکان (${def.allowedMenuLanguages.length})`
                        : `All Languages (${def.allowedMenuLanguages.length})`}
                    </span>
                  </li>
                  {[
                    { label: dict.plans.customBrand, ok: def.customBranding },
                    { label: dict.plans.svgExport, ok: def.qrDownloadSvg },
                    { label: dict.plans.watermarkFree, ok: def.removeWatermark },
                  ].map((row) => (
                    <li key={row.label} className="flex items-center justify-between gap-2">
                      <span className={isFeatured ? 'text-[#D8C9B5]' : 'text-[#5A483B]'}>
                        {row.label}
                      </span>
                      {row.ok ? (
                        <Check
                          className={`h-4 w-4 ${isFeatured ? 'text-[#E3C17C]' : 'text-[#2C6B46]'}`}
                        />
                      ) : (
                        <X className="h-4 w-4 text-[#A08F7F]" />
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {planKey === 'free' ? (
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => void onDowngradeToFree()}
                  className={`mt-6 w-full rounded-xl py-2.5 text-[13px] font-semibold transition-colors ${
                    isCurrent
                      ? 'border border-[#D5C5AD] bg-[#EFE6D8] text-[#6C5A4C]'
                      : 'border border-[#C9B390] bg-white text-[#24160F] hover:bg-[#F3ECE1]'
                  }`}
                >
                  {isCurrent ? dict.plans.currentPlan : dict.licensing.switchToFree}
                </button>
              ) : (
                <div className="mt-6 space-y-2">
                  {!isCurrent && (
                    <a
                      href={buildWhatsAppUrl(
                        isCkb
                          ? `سڵاو، دەمەوێت ${dict.plans[planKey]} بکڕم بۆ هەژمارەکەم (${userEmail ?? profile.businessName}) لە KRD Menu Studio.`
                          : `Hello, I would like to buy the ${dict.plans[planKey]} for my account (${userEmail ?? profile.businessName}) on KRD Menu Studio.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold transition-colors ${
                        isFeatured
                          ? 'btn-brass'
                          : 'bg-[#21130C] text-[#FAF0DD] hover:bg-[#311D13]'
                      }`}
                    >
                      <MessageCircle
                        className={`h-4 w-4 ${isFeatured ? '' : 'text-[#DFB86B]'}`}
                      />
                      <span>
                        {isCkb
                          ? `کڕینی پاکێج (${SALES_PHONE_DISPLAY})`
                          : `Buy Package (${SALES_PHONE_DISPLAY})`}
                      </span>
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={focusKeyActivation}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[12.5px] font-semibold transition-colors ${
                      isCurrent
                        ? isFeatured
                          ? 'border border-[#B0843B]/40 bg-white/10 text-[#E5D3B3]'
                          : 'border border-[#D5C5AD] bg-[#EFE6D8] text-[#6C5A4C]'
                        : isFeatured
                        ? 'border border-[#DFB86B]/45 bg-white/8 text-[#FAF0DD] hover:bg-white/15'
                        : 'border border-[#C9B390] bg-white text-[#24160F] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    {!isCurrent && <KeyRound className="h-3.5 w-3.5" />}
                    <span>
                      {isCurrent ? dict.plans.currentPlan : dict.licensing.activateViaKey}
                    </span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Workspace preferences & Cloud sync */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 space-y-4">
          <h2 className="text-[16px] font-bold text-[#24160F]">
            {profile.language === 'ckb' ? 'ڕێکخستنی گشتی ستۆدیۆ' : 'Studio Preferences'}
          </h2>
          <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
            <span>{dict.editor.menuName}</span>
            <input
              type="text"
              value={profile.businessName}
              onChange={(e) => onUpdatePreferences({ businessName: e.target.value })}
              className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" />
                {dict.editor.interfaceLanguage}
              </span>
              <select
                value={profile.language}
                onChange={(e) =>
                  onUpdatePreferences({ language: e.target.value as AppLanguage })
                }
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px]"
              >
                <option value="ckb">کوردی (سۆرانی)</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span>{dict.editor.currency}</span>
              <select
                value={profile.currency}
                onChange={(e) =>
                  onUpdatePreferences({ currency: e.target.value as CurrencyCode })
                }
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px]"
              >
                <option value="IQD">IQD (دینار)</option>
                <option value="USD">USD ($)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5">
          <div>
            <h2 className="text-[16px] font-bold text-[#24160F]">{dict.auth.syncedCloud}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#6C5A4C]">
              <span dir="ltr" className="inline-block font-mono text-[12.5px]">
                {userEmail ?? ''}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#D5C5AD] bg-white px-4 py-2.5 text-[13px] font-medium text-[#24160F] hover:bg-[#EFE6D8]"
          >
            <LogOut className="h-4 w-4" />
            <span>{dict.auth.signOut}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
