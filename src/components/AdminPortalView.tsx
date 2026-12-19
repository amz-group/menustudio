import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  CheckCircle2,
  Copy,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  ActivationKeyRecord,
  AppLanguage,
  LicenseKeyStatus,
  PaidPlanId,
} from '../types';
import { formatAuthErrorMessage, resendVerificationEmail } from '../lib/firebase';
import { getDict } from '../utils/i18n';
import { BrandMark } from './BrandMark';

interface AdminPortalViewProps {
  language: AppLanguage;
  onToggleLanguage: () => void;
  authReady: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  isAdminEmail?: boolean;
  emailVerified?: boolean;
  userEmail?: string | null;
  activationKeys: ActivationKeyRecord[];
  loadingKeys: boolean;
  onRefreshKeys: () => Promise<void>;
  onGenerateKey: (
    plan: PaidPlanId,
    durationDays: number,
    note: string
  ) => Promise<ActivationKeyRecord | null>;
  onRevokeKey: (code: string) => Promise<void>;
  onDeleteKey: (code: string) => Promise<void>;
  onSignIn: () => void;
  onEmailSignIn?: (email: string, password: string) => Promise<void>;
  onSignOut: () => void;
  authError?: string | null;
}

function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  if (iso === 'lifetime') return '∞';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toISOString().slice(0, 10);
}

export function AdminPortalView({
  language,
  onToggleLanguage,
  authReady,
  isSignedIn,
  isAdmin,
  isAdminEmail = false,
  emailVerified = false,
  userEmail,
  activationKeys,
  loadingKeys,
  onRefreshKeys,
  onGenerateKey,
  onRevokeKey,
  onDeleteKey,
  onSignIn,
  onEmailSignIn,
  onSignOut,
  authError,
}: AdminPortalViewProps) {
  const dict = getDict(language);
  const isKurdish = language === 'ckb';
  const BackIcon = isKurdish ? ArrowRight : ArrowLeft;

  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  const [genPlan, setGenPlan] = useState<PaidPlanId>('pro');
  const [genDuration, setGenDuration] = useState<number>(365);
  const [genNote, setGenNote] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [lastCreatedKey, setLastCreatedKey] = useState<ActivationKeyRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | LicenseKeyStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    let unused = 0;
    let used = 0;
    let revoked = 0;
    for (const k of activationKeys) {
      if (k.status === 'unused') unused += 1;
      else if (k.status === 'used') used += 1;
      else revoked += 1;
    }
    return { total: activationKeys.length, unused, used, revoked };
  }, [activationKeys]);

  const filteredKeys = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activationKeys.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (!q) return true;
      return (
        rec.code.toLowerCase().includes(q) ||
        (rec.note ?? '').toLowerCase().includes(q) ||
        (rec.redeemedEmail ?? '').toLowerCase().includes(q)
      );
    });
  }, [activationKeys, statusFilter, searchTerm]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (genLoading) return;
    setGenLoading(true);
    try {
      const created = await onGenerateKey(genPlan, genDuration, genNote.trim());
      if (created) {
        setLastCreatedKey(created);
        setGenNote('');
      }
    } finally {
      setGenLoading(false);
    }
  };

  const durationLabel = (days: number) => {
    if (days === 0) return dict.licensing.durationLifetime;
    if (days === 30) return dict.licensing.duration30;
    if (days === 90) return dict.licensing.duration90;
    if (days === 365) return dict.licensing.duration365;
    return `${days}d`;
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip bg-[#180E09] p-6 text-[#FAF3E6]">
        <BrandMark size="lg" light />
        <p className="mt-4 text-[13px] text-[#C8B293]">
          {isKurdish ? 'پشکنینی مۆڵەتی بەڕێوەبەر...' : 'Verifying administrator session...'}
        </p>
      </div>
    );
  }

  // Gate 1: Not signed in yet
  if (!isSignedIn) {
    return (
      <div
        className="flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip bg-[#180E09] p-4 sm:p-5 text-[#FAF3E6]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 18%, rgba(176,132,59,0.2) 0%, rgba(24,14,9,0) 56%)',
        }}
      >
        <div className="w-full max-w-md rounded-2xl border border-[#B0843B]/35 bg-[#22140D] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
          <div className="flex items-center justify-between gap-2.5">
            <BrandMark size="sm" light hideSubtitleOnMobile />
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-[12px] font-medium text-[#E5D3B3] hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5 text-[#DFB86B]" />
              <span>{isKurdish ? 'EN' : 'کوردی'}</span>
            </button>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5 sm:mt-7 sm:pt-6">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#DFB86B]">
              <Lock className="h-3.5 w-3.5" />
              <span>{isKurdish ? 'پەڕەی تایبەتی بەڕێوەبەر' : 'Private Studio Admin Console'}</span>
            </div>
            <h1 className="mt-2 font-serif-luxury text-[22px] font-bold text-[#FAF3E6] sm:text-[24px]">
              {isKurdish ? 'چوونەژوورەوەی ئەدمین' : 'Administrator Sign-In'}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#C8B293]">
              {isKurdish
                ? 'ئەم لینکە تەنها بۆ بەڕێوەبەرانی KRD Menu Studio تایبەتە بۆ دروستکردن و بەڕێوەبردنی کلیلەکانی ئەکتیڤکردن. بە هەژماری Google یان ئیمەیڵ و وشەی نهێنی ئەدمین بچۆرە ژوورەوە.'
                : 'This dedicated URL is restricted to verified KRD Menu Studio administrators for issuing and managing activation keys. Sign in with your authorized Google or email account.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-[#C95C52]/50 bg-[#A43B31]/20 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#FFD2CD]"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={onSignIn}
              className="btn-brass mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[13.5px] font-semibold"
            >
              <LogIn className="h-4 w-4" />
              <span>{dict.auth.signInGoogle}</span>
            </button>

            {onEmailSignIn && (
              <>
                <div className="my-4 flex items-center gap-3 text-[11.5px] text-[#9E876D]">
                  <span className="h-px flex-1 bg-white/10" />
                  <span>{isKurdish ? 'یان بە ئیمەیڵ و وشەی نهێنی' : 'or with email & password'}</span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (emailSubmitting || !adminEmailInput.trim() || !adminPasswordInput) return;
                    setEmailSubmitting(true);
                    try {
                      await onEmailSignIn(adminEmailInput.trim(), adminPasswordInput);
                    } finally {
                      setEmailSubmitting(false);
                    }
                  }}
                  className="space-y-3"
                >
                  <label className="block space-y-1 text-[12px] font-medium text-[#D8C5A8]">
                    <span>{isKurdish ? 'ناونیشانی ئیمەیڵ' : 'Email address'}</span>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      value={adminEmailInput}
                      onChange={(e) => setAdminEmailInput(e.target.value)}
                      placeholder="admin@krdgroup.dev"
                      className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-start text-[13px] text-[#FAF3E6] placeholder:text-[#8E775F] focus:border-[#DFB86B] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1 text-[12px] font-medium text-[#D8C5A8]">
                    <span>{isKurdish ? 'وشەی نهێنی' : 'Password'}</span>
                    <input
                      type="password"
                      dir="ltr"
                      required
                      value={adminPasswordInput}
                      onChange={(e) => setAdminPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-start text-[13px] text-[#FAF3E6] placeholder:text-[#8E775F] focus:border-[#DFB86B] focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={emailSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFB86B]/45 bg-white/8 py-2.5 text-[13px] font-semibold text-[#FAF3E6] transition-colors hover:bg-white/14 disabled:opacity-60"
                  >
                    {emailSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#DFB86B]" />
                    ) : (
                      <Mail className="h-4 w-4 text-[#DFB86B]" />
                    )}
                    <span>{isKurdish ? 'چوونەژوورەوە بە ئیمەیڵ' : 'Sign in with Email'}</span>
                  </button>
                </form>
              </>
            )}

            <a
              href="/"
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/4 py-2.5 text-[12.5px] font-medium text-[#D8C5A8] hover:bg-white/8"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span>{isKurdish ? 'گەڕانەوە بۆ ویبسایتی سەرەکی' : 'Return to Main Website'}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in, but NOT the authorized admin account
  if (!isAdmin) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip bg-[#180E09] p-4 sm:p-5 text-[#FAF3E6]">
        <div className="w-full max-w-md rounded-2xl border border-[#A43B31]/50 bg-[#22140D] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
          <div className="flex items-center justify-between gap-2.5">
            <BrandMark size="sm" light hideSubtitleOnMobile />
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-[12px] font-medium text-[#E5D3B3] hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5 text-[#DFB86B]" />
              <span>{isKurdish ? 'EN' : 'کوردی'}</span>
            </button>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5 sm:mt-7 sm:pt-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#A43B31]/20 text-[#F28C82]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-[21px] font-bold text-[#FAF3E6]">
              {isAdminEmail && !emailVerified
                ? isKurdish
                  ? 'ئیمەیڵی ئەدمین پشتڕاست بکەرەوە'
                  : 'Verify Your Admin Email'
                : isKurdish
                ? 'دەسەڵاتی چوونەژوورەوەت نییە'
                : 'Access Denied'}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#C8B293]">
              {isAdminEmail && !emailVerified
                ? isKurdish
                  ? 'ئەم هەژمارە ئەدمینە، بەڵام بۆ پاراستنی ئاسایش پێویستە سەرەتا ئیمەیڵەکەت پشتڕاست بکەیتەوە (یان بە Google بچیتە ژوورەوە). سندوقی ئیمەیڵەکەت بپشکنە و لینکەکە بکەرەوە.'
                  : 'This account is an authorized administrator, but your email address must be verified first (or sign in with Google). Please check your inbox and click the verification link.'
                : isKurdish
                ? 'هەژماری ئێستات مۆڵەتی ئەدمینی نییە بۆ ئەم پەڕەیە.'
                : 'Your currently signed-in account does not have administrator privileges for this console.'}
            </p>
            {userEmail && (
              <p
                dir="ltr"
                className="mt-3 rounded-xl border border-white/10 bg-black/25 px-3.5 py-2 font-mono text-[12px] text-[#E5D3B3]"
              >
                {userEmail}
              </p>
            )}

            {isAdminEmail && !emailVerified && (
              <div className="mt-4 space-y-2.5">
                {verifyNotice && (
                  <p className="rounded-xl border border-[#DFB86B]/35 bg-[#B0843B]/15 px-3 py-2 text-[12px] text-[#F1D392]">
                    {verifyNotice}
                  </p>
                )}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={sendingVerify}
                    onClick={async () => {
                      setSendingVerify(true);
                      setVerifyNotice(null);
                      try {
                        await resendVerificationEmail();
                        setVerifyNotice(
                          isKurdish
                            ? 'ئیمەیڵی پشتڕاستکردنەوە نێردرا. دوای کلیک کردن لە لینکەکە، پەڕەکە نوێ بکەرەوە.'
                            : 'Verification email sent. Reload this page after clicking the link.'
                        );
                      } catch (err) {
                        setVerifyNotice(formatAuthErrorMessage(err, language));
                      } finally {
                        setSendingVerify(false);
                      }
                    }}
                    className="btn-brass inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12.5px] font-semibold disabled:opacity-60"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>
                      {sendingVerify
                        ? isKurdish
                          ? 'دەنێردرێت...'
                          : 'Sending...'
                        : isKurdish
                        ? 'ناردنەوەی ئیمەیڵی پشتڕاستکردنەوە'
                        : 'Resend Verification Email'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-[12.5px] font-medium text-[#FAF3E6] hover:bg-white/14"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{isKurdish ? 'پشکنینەوە' : 'Refresh'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#B0843B]/45 bg-transparent py-2.5 text-[13px] font-medium text-[#FAF0DD] hover:bg-white/8"
              >
                <LogOut className="h-4 w-4" />
                <span>{dict.auth.signOut}</span>
              </button>
              <a
                href="/"
                className="btn-brass inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold"
              >
                <BackIcon className="h-4 w-4" />
                <span>{isKurdish ? 'ویبسایتی سەرەکی' : 'Main Website'}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authorized Admin Console
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-[#F6F1E9] text-[#24160F]">
      {/* Standalone Dark Luxury Admin Topbar */}
      <header className="sticky top-0 z-30 border-b border-[#B0843B]/25 bg-[#21130C] px-3 py-3 text-[#FAF3E6] sm:px-6 sm:py-3.5">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark size="sm" light hideSubtitleOnMobile />
            <span className="hidden h-6 w-px bg-white/15 sm:inline-block" />
            <div className="hidden items-center gap-1.5 text-[12.5px] font-semibold text-[#DFB86B] sm:flex">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{isKurdish ? 'پانێڵی ئەدمین' : 'Admin Console'}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {userEmail && (
              <span
                dir="ltr"
                className="hidden max-w-[210px] truncate rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 font-mono text-[11.5px] text-[#E5D3B3] lg:inline-block"
              >
                {userEmail}
              </span>
            )}
            <button
              type="button"
              onClick={() => void onRefreshKeys()}
              disabled={loadingKeys}
              aria-label={isKurdish ? 'نوێکردنەوە' : 'Refresh'}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 text-[12px] font-medium text-[#FAF0DD] hover:bg-white/10 disabled:opacity-50 sm:w-auto sm:px-3"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#DFB86B] ${loadingKeys ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isKurdish ? 'نوێکردنەوە' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isKurdish ? 'Switch to English' : 'گۆڕین بۆ کوردی'}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 text-[12px] font-medium text-[#FAF0DD] hover:bg-white/10 sm:px-3"
            >
              <Globe className="h-3.5 w-3.5 text-[#DFB86B]" />
              <span className="hidden sm:inline">{isKurdish ? 'English' : 'کوردی'}</span>
              <span className="sm:hidden">{isKurdish ? 'EN' : 'کوردی'}</span>
            </button>
            <a
              href="/"
              aria-label={isKurdish ? 'ویبسایت' : 'Website'}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 text-[12px] font-medium text-[#FAF0DD] hover:bg-white/10 sm:w-auto sm:px-3"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isKurdish ? 'ویبسایت' : 'Website'}</span>
            </a>
            <button
              type="button"
              onClick={onSignOut}
              aria-label={dict.auth.signOut}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border border-[#B0843B]/45 bg-[#B0843B]/15 text-[12px] font-medium text-[#F5DC9F] hover:bg-[#B0843B]/25 sm:w-auto sm:px-3"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{dict.auth.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] space-y-5 p-3.5 sm:space-y-6 sm:p-6">
        {/* Heading + KPI Strip */}
        <div>
          <h1 className="text-[21px] font-bold text-[#24160F] sm:text-[24px]">
            {dict.licensing.adminPanelTitle}
          </h1>
          <p className="mt-1 text-[13px] text-[#6C5A4C]">{dict.licensing.adminPanelSubtitle}</p>
        </div>

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: isKurdish ? 'کۆی کلیلەکان' : 'Total Keys Issued',
              value: stats.total,
              tone: 'text-[#24160F]',
            },
            {
              label: dict.licensing.statusUnused,
              value: stats.unused,
              tone: 'text-[#2C6B46]',
            },
            {
              label: dict.licensing.statusUsed,
              value: stats.used,
              tone: 'text-[#9C702B]',
            },
            {
              label: dict.licensing.statusRevoked,
              value: stats.revoked,
              tone: 'text-[#9A332A]',
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-5"
            >
              <div className="text-[12.5px] font-medium text-[#6C5A4C]">{kpi.label}</div>
              <div
                dir="ltr"
                className={`mt-2 inline-block font-mono-nums text-[28px] font-bold tabular-nums ${kpi.tone}`}
              >
                {kpi.value}
              </div>
            </div>
          ))}
        </section>

        {/* Key Generator Card */}
        <section className="rounded-2xl border border-[#DFC9A4] bg-[#FCF9F4] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#21130C] text-[#DFB86B]">
              <KeyRound className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-[#24160F]">
                {dict.licensing.generateKeyBtn}
              </h2>
              <p className="text-[12px] text-[#6C5A4C]">
                {isKurdish
                  ? 'کلیلە دروستکراوەکان ڕاستەوخۆ لە بنکەدراوەی Cloud پاشەکەوت دەبن و ئامادەن بۆ ناردن بۆ کڕیار.'
                  : 'Generated keys are saved immediately to Cloud Firestore and ready to share with paying customers.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleGenerate}
            className="grid grid-cols-1 gap-3 rounded-xl border border-[#EAE0D1] bg-white p-4 md:grid-cols-12 md:items-end"
          >
            <label className="block space-y-1.5 text-[12px] font-medium text-[#5A483B] md:col-span-3">
              <span>{dict.licensing.planSelectLabel}</span>
              <select
                value={genPlan}
                onChange={(e) => setGenPlan(e.target.value as PaidPlanId)}
                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2.5 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              >
                <option value="pro">{dict.plans.pro}</option>
                <option value="business">{dict.plans.business}</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-[12px] font-medium text-[#5A483B] md:col-span-3">
              <span>{dict.licensing.durationLabel}</span>
              <select
                value={genDuration}
                onChange={(e) => setGenDuration(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2.5 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              >
                <option value={30}>{dict.licensing.duration30}</option>
                <option value={90}>{dict.licensing.duration90}</option>
                <option value={365}>{dict.licensing.duration365}</option>
                <option value={0}>{dict.licensing.durationLifetime}</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-[12px] font-medium text-[#5A483B] md:col-span-3">
              <span>{dict.licensing.customerNoteLabel}</span>
              <input
                type="text"
                value={genNote}
                onChange={(e) => setGenNote(e.target.value)}
                placeholder={dict.licensing.customerNotePlaceholder}
                maxLength={140}
                className="w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3 py-2.5 text-[13px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              />
            </label>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={genLoading}
                className="btn-brass inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>{dict.licensing.generateKeyBtn}</span>
              </button>
            </div>
          </form>

          {lastCreatedKey && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFC592] bg-[#FBF1DE] px-4 py-3 text-[13px] text-[#4E330B]">
              <div className="flex flex-wrap items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#2C6B46]" />
                <span className="font-semibold">
                  {isKurdish ? 'کلیلی نوێ دروستکرا:' : 'New key issued:'}
                </span>
                <code
                  dir="ltr"
                  className="inline-block rounded-lg bg-white/90 px-3 py-1 font-mono text-[14px] font-bold tracking-wider text-[#24160F]"
                >
                  {lastCreatedKey.code}
                </code>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(lastCreatedKey.code)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5BA8A] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#24160F] hover:bg-[#F5ECD9]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>
                  {copiedCode === lastCreatedKey.code ? dict.qr.copied : dict.licensing.copyKey}
                </span>
              </button>
            </div>
          )}
        </section>

        {/* Issued Keys Management Table */}
        <section className="space-y-4 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-[16px] font-bold text-[#24160F]">
              {dict.licensing.issuedKeysTitle} ({filteredKeys.length})
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F7C6B]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={isKurdish ? 'گەڕان بە کلیل یان کڕیار...' : 'Search key or note...'}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white py-2 ps-8 pe-3 text-[12.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                />
              </div>

              <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-xl border border-[#DFD2BE] bg-white p-0.5 text-[12px]">
                {(
                  [
                    { id: 'all', label: dict.common.all },
                    { id: 'unused', label: dict.licensing.statusUnused },
                    { id: 'used', label: dict.licensing.statusUsed },
                    { id: 'revoked', label: dict.licensing.statusRevoked },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                      statusFilter === tab.id
                        ? 'bg-[#21130C] text-[#FAF0DD]'
                        : 'text-[#6C5A4C] hover:text-[#24160F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredKeys.length === 0 ? (
            <p className="rounded-xl border border-[#EAE0D1] bg-white px-4 py-8 text-center text-[13px] text-[#7D6A59]">
              {dict.licensing.noKeysYet}
            </p>
          ) : (
            <>
              {/* Mobile & Tablet Cards */}
              <div className="space-y-3 lg:hidden">
                {filteredKeys.map((rec) => {
                  const statusColor =
                    rec.status === 'unused'
                      ? 'bg-[#EBF6EF] text-[#2C6B46]'
                      : rec.status === 'used'
                      ? 'bg-[#F3ECE1] text-[#7D6A59]'
                      : 'bg-[#FDF1F0] text-[#A0342A]';
                  const statusText =
                    rec.status === 'unused'
                      ? dict.licensing.statusUnused
                      : rec.status === 'used'
                      ? dict.licensing.statusUsed
                      : dict.licensing.statusRevoked;

                  return (
                    <div
                      key={rec.code}
                      className="rounded-xl border border-[#EAE0D1] bg-white p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <code
                          dir="ltr"
                          className="break-all font-mono text-[13px] font-bold tracking-wide text-[#24160F]"
                        >
                          {rec.code}
                        </code>
                        <span
                          className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${statusColor}`}
                        >
                          {statusText}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[12px]">
                        <div>
                          <div className="text-[11px] text-[#8A7664]">
                            {dict.licensing.planSelectLabel}
                          </div>
                          <div className="font-semibold text-[#24160F]">
                            {dict.plans[rec.plan]}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#8A7664]">
                            {dict.licensing.durationLabel}
                          </div>
                          <div className="text-[#5A483B]">{durationLabel(rec.durationDays)}</div>
                        </div>
                      </div>

                      {rec.note && (
                        <div className="rounded-lg bg-[#FAF6F0] px-2.5 py-1.5 text-[12px] text-[#5A483B]">
                          {rec.note}
                        </div>
                      )}

                      {rec.status === 'used' && (
                        <div className="rounded-lg border border-[#EFE6D8] bg-[#FCF9F4] px-2.5 py-2 text-[11.5px] space-y-0.5">
                          <div dir="ltr" className="break-all font-mono text-[#24160F]">
                            {rec.redeemedEmail || rec.redeemedBy || '—'}
                          </div>
                          <div dir="ltr" className="font-mono-nums text-[#8A7664]">
                            {rec.expiresAt === 'lifetime'
                              ? dict.licensing.lifetimeLabel
                              : formatDateShort(rec.expiresAt)}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 border-t border-[#F1E8DA] pt-2.5">
                        <button
                          type="button"
                          onClick={() => void handleCopy(rec.code)}
                          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E2D6C5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#3D2B20] hover:bg-[#F3ECE1]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>
                            {copiedCode === rec.code ? dict.qr.copied : dict.licensing.copyKey}
                          </span>
                        </button>
                        {rec.status === 'unused' && (
                          <button
                            type="button"
                            onClick={() => void onRevokeKey(rec.code)}
                            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E5C6C3] bg-white px-3 py-1.5 text-[12px] font-medium text-[#9A332A] hover:bg-[#FDF1F0]"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>{dict.licensing.revokeBtn}</span>
                          </button>
                        )}
                        {rec.status !== 'used' && (
                          <button
                            type="button"
                            onClick={() => void onDeleteKey(rec.code)}
                            aria-label={dict.common.delete}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5D8C6] bg-white text-[#8A7664] hover:border-[#E5C6C3] hover:bg-[#FDF1F0] hover:text-[#9A332A]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-[#EAE0D1] bg-white lg:block">
                <table className="w-full min-w-[780px] border-collapse text-start text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#EFE6D8] bg-[#FAF6F0] text-[#6C5A4C]">
                      <th className="px-4 py-2.5 font-semibold text-start">
                        {dict.licensing.keyInputLabel}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-start">
                        {dict.licensing.planSelectLabel}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-start">
                        {dict.licensing.durationLabel}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-start">
                        {dict.licensing.customerNoteLabel}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-start">
                        {isKurdish ? 'بەکارهێنەر / بەسەرچوون' : 'Redeemed By / Expires'}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-start">{dict.table.status}</th>
                      <th className="px-4 py-2.5 font-semibold text-end">{dict.table.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E8DA]">
                    {filteredKeys.map((rec) => {
                      const statusColor =
                        rec.status === 'unused'
                          ? 'text-[#2C6B46]'
                          : rec.status === 'used'
                          ? 'text-[#7D6A59]'
                          : 'text-[#A0342A]';
                      const statusText =
                        rec.status === 'unused'
                          ? dict.licensing.statusUnused
                          : rec.status === 'used'
                          ? dict.licensing.statusUsed
                          : dict.licensing.statusRevoked;

                      return (
                        <tr key={rec.code} className="hover:bg-[#FCF9F4]">
                          <td className="px-4 py-3">
                            <code
                              dir="ltr"
                              className="inline-block font-mono text-[12.5px] font-semibold tracking-wide text-[#24160F]"
                            >
                              {rec.code}
                            </code>
                          </td>
                          <td className="px-4 py-3 font-medium text-[#24160F]">
                            {dict.plans[rec.plan]}
                          </td>
                          <td className="px-4 py-3 text-[#5A483B]">
                            {durationLabel(rec.durationDays)}
                          </td>
                          <td className="max-w-[190px] truncate px-4 py-3 text-[#6C5A4C]">
                            {rec.note || '—'}
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#6C5A4C]">
                            {rec.status === 'used' ? (
                              <div className="space-y-0.5">
                                <div dir="ltr" className="max-w-[180px] truncate font-mono text-[11.5px] text-[#24160F]">
                                  {rec.redeemedEmail || rec.redeemedBy || '—'}
                                </div>
                                <div dir="ltr" className="font-mono-nums text-[11px] text-[#8A7664]">
                                  {rec.expiresAt === 'lifetime'
                                    ? dict.licensing.lifetimeLabel
                                    : formatDateShort(rec.expiresAt)}
                                </div>
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className={`px-4 py-3 font-semibold ${statusColor}`}>{statusText}</td>
                          <td className="px-4 py-3 text-end">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleCopy(rec.code)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6C5] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#3D2B20] hover:bg-[#F3ECE1]"
                              >
                                <Copy className="h-3 w-3" />
                                <span>
                                  {copiedCode === rec.code ? dict.qr.copied : dict.licensing.copyKey}
                                </span>
                              </button>
                              {rec.status === 'unused' && (
                                <button
                                  type="button"
                                  onClick={() => void onRevokeKey(rec.code)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5C6C3] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#9A332A] hover:bg-[#FDF1F0]"
                                >
                                  <Ban className="h-3 w-3" />
                                  <span>{dict.licensing.revokeBtn}</span>
                                </button>
                              )}
                              {rec.status !== 'used' && (
                                <button
                                  type="button"
                                  onClick={() => void onDeleteKey(rec.code)}
                                  aria-label={dict.common.delete}
                                  className="inline-flex items-center justify-center rounded-lg border border-[#E5D8C6] bg-white p-1.5 text-[#8A7664] hover:border-[#E5C6C3] hover:bg-[#FDF1F0] hover:text-[#9A332A]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
