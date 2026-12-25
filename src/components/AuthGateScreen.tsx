import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  Globe,
  Info,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  Mail,
  Palette,
  QrCode,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import type { AppLanguage } from '../types';
import {
  formatAuthErrorMessage,
  sendMagicEmailLink,
  sendPasswordReset,
  signInWithEmailPassword,
  signInWithGoogle,
  signUpWithEmailPassword,
} from '../lib/firebase';
import { AboutModal, CREATOR_NAME, KRD_GROUP_URL } from './AboutView';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

export type AuthScreenMode = 'signin' | 'signup' | 'magic' | 'reset';

interface AuthGateScreenProps {
  language: AppLanguage;
  onToggleLanguage: () => void;
  initialError?: string | null;
}

function GoogleIcon() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthGateScreen({
  language,
  onToggleLanguage,
  initialError,
}: AuthGateScreenProps) {
  const isCkb = language === 'ckb';
  const BackIcon = isCkb ? ArrowRight : ArrowLeft;
  const [mode, setMode] = useState<AuthScreenMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError ?? null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (initialError) {
      setErrorMsg(initialError);
    }
  }, [initialError]);

  const switchMode = (next: AuthScreenMode) => {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleGoogleSignIn = async () => {
    if (googleSubmitting || submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err, language));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || googleSubmitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(
        isCkb ? 'تکایە ناونیشانی ئیمەیڵێکی دروست بنووسە.' : 'Please enter a valid email address.'
      );
      return;
    }

    if ((mode === 'signin' || mode === 'signup') && password.length < 6) {
      setErrorMsg(
        isCkb
          ? 'وشەی نهێنی پێویستە لانیکەم ٦ پیت یان ژمارە بێت.'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }

    if (mode === 'signup' && fullName.trim().length < 2) {
      setErrorMsg(
        isCkb
          ? 'تکایە ناوی تەواو یان ناوی براندەکەت بنووسە.'
          : 'Please enter your full name or brand name.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailPassword(trimmedEmail, password);
      } else if (mode === 'signup') {
        await signUpWithEmailPassword(trimmedEmail, password, fullName);
      } else if (mode === 'magic') {
        await sendMagicEmailLink(trimmedEmail);
        setSuccessMsg(
          isCkb
            ? `لینکی چوونەژوورەوەی خێرا نێردرا بۆ ${trimmedEmail}. تکایە سندوقی ئیمەیڵەکەت بپشکنە و کلیک لە لینکەکە بکە.`
            : `A passwordless sign-in link was sent to ${trimmedEmail}. Open it in this browser to sign in.`
        );
      } else if (mode === 'reset') {
        await sendPasswordReset(trimmedEmail);
        setSuccessMsg(
          isCkb
            ? `لینکی گۆڕینی وشەی نهێنی نێردرا بۆ ${trimmedEmail}.`
            : `Password reset instructions have been sent to ${trimmedEmail}.`
        );
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err, language));
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: Array<{ id: Exclude<AuthScreenMode, 'reset'>; label: string }> = [
    { id: 'signin', label: isCkb ? 'چوونەژوورەوە' : 'Sign In' },
    { id: 'signup', label: isCkb ? 'هەژماری نوێ' : 'Sign Up' },
    { id: 'magic', label: isCkb ? 'لینکی خێرا' : 'Magic Link' },
  ];

  return (
    <div
      className="flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-[#F6F1E9] text-[#24160F]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 14%, rgba(196,152,74,0.14) 0%, rgba(246,241,233,0) 42%), radial-gradient(circle at 88% 82%, rgba(141,99,40,0.12) 0%, rgba(246,241,233,0) 44%)',
      }}
    >
      {/* Minimal Responsive Top Bar */}
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-2 px-3.5 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
        <BrandMark size="sm" light={false} hideSubtitleOnMobile />
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            aria-label={isCkb ? 'دەربارە' : 'About'}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#DFD2BE] bg-white px-2.5 text-[12px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1] sm:h-auto sm:px-3.5 sm:py-2 sm:text-[12.5px]"
          >
            <Info className="h-3.5 w-3.5 shrink-0 text-[#A67B35]" />
            <span className="hidden xs:inline sm:inline">{isCkb ? 'دەربارە' : 'About'}</span>
          </button>
          <PWAInstallButton language={language} alwaysShowGuideFallback compactOnMobile />
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#DFD2BE] bg-white px-2.5 text-[12px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1] sm:h-auto sm:px-3.5 sm:py-2 sm:text-[12.5px]"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#A67B35]" />
            <span>{isCkb ? 'English' : 'کوردی'}</span>
          </button>
        </div>
      </header>

      {/* Main Centered Luxury Split Card */}
      <main className="mx-auto flex w-full max-w-[940px] flex-1 items-center justify-center px-3.5 py-3 sm:px-6 sm:py-6">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-[22px] border border-[#DFC9A4] bg-[#FCF9F4] shadow-[0_24px_60px_rgba(33,19,12,0.12)] sm:rounded-[28px] md:grid-cols-12">
          {/* Compact Mobile Brand Header Strip (visible only on < md so Sign-In stays above the fold) */}
          <div
            className="flex items-center justify-between gap-3 bg-[#21130C] px-5 py-4 text-[#FAF3E6] md:hidden"
            style={{
              backgroundImage:
                'radial-gradient(circle at 85% 10%, rgba(212,167,84,0.24) 0%, rgba(33,19,12,0) 60%), linear-gradient(135deg, #27160D 0%, #150B06 100%)',
            }}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-wide text-[#DFB86B]">
                MENOVA · Digital Menu Solution
              </div>
              <h1 className="mt-0.5 font-serif-luxury text-[18px] leading-snug font-bold text-[#FAF0DD]">
                {isCkb ? 'مێنووی دیجیتاڵی شاهانە بۆ کارەکەت' : 'Luxury Digital Menu Solution'}
              </h1>
            </div>
            <BrandMark compact size="sm" light />
          </div>

          {/* Dark Espresso Brand Showcase (desktop left rail, mobile below sign-in form) */}
          <section
            className="order-2 flex flex-col justify-between bg-[#21130C] p-5 text-[#FAF3E6] sm:p-8 md:order-1 md:col-span-5 md:p-9"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 8%, rgba(212,167,84,0.24) 0%, rgba(33,19,12,0) 56%), linear-gradient(180deg, #27160D 0%, #150B06 100%)',
            }}
          >
            <div className="hidden md:block">
              <BrandMark size="lg" light />
              <h1 className="mt-7 font-serif-luxury text-[26px] leading-snug font-bold text-[#FAF0DD]">
                {isCkb
                  ? 'پلاتفۆرمی مێنووی دیجیتاڵی شاهانە'
                  : 'Luxury Digital Menu Solution'}
              </h1>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#D0BEA6]">
                {isCkb
                  ? 'بۆ بەکارهێنانی سیستەمەکە، دروستکردنی مێنوو و بەڕێوەبردنی کۆدی QR پێویستە هەژمارت هەبێت. بە خۆڕایی تۆمار بە یان بچۆرە ژوورەوە.'
                  : 'An account is required to access the studio. Sign in or create your free account to design menus and publish live QR codes.'}
              </p>
            </div>

            <ul className="space-y-3.5 text-[12.5px] text-[#E6D7C1] sm:text-[13px] md:mt-8 md:space-y-4 md:border-t md:border-white/10 md:pt-6">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B0843B]/20 text-[#E5C17A]">
                  <Palette className="h-4 w-4" />
                </span>
                <span>
                  {isCkb
                    ? 'ستۆدیۆی دیزاینی تەواو بۆ چێشتخانە، کافی و شیرینەمەنی'
                    : 'Bespoke themes, layouts, and palettes for restaurants, cafes & patisseries'}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B0843B]/20 text-[#E5C17A]">
                  <QrCode className="h-4 w-4" />
                </span>
                <span>
                  {isCkb
                    ? 'لینکی ڕاستەوخۆ و کۆدی QR ی چاپی کوالێتی بەرز بۆ میوانەکان'
                    : 'Instant customer QR links and print-ready table cards'}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B0843B]/20 text-[#E5C17A]">
                  <KeyRound className="h-4 w-4" />
                </span>
                <span>
                  {isCkb
                    ? 'پاشەکەوتی پارێزراوی Cloud و چالاککردنی پلان بە کلیل'
                    : 'Secure cloud sync and verified activation key upgrades'}
                </span>
              </li>
            </ul>
          </section>

          {/* Interactive Authentication Form Panel (first on mobile, right column on desktop) */}
          <section className="order-1 p-5 sm:p-8 md:order-2 md:col-span-7 md:p-9">
            {mode === 'reset' ? (
              <div className="mb-5">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#7D6A59] hover:text-[#24160F]"
                >
                  <BackIcon className="h-3.5 w-3.5" />
                  <span>{isCkb ? 'گەڕانەوە بۆ چوونەژوورەوە' : 'Back to Sign In'}</span>
                </button>
                <h2 className="mt-3 text-[20px] font-bold text-[#24160F] sm:text-[22px]">
                  {isCkb ? 'گەڕاندنەوەی وشەی نهێنی' : 'Reset Your Password'}
                </h2>
                <p className="mt-1 text-[13px] text-[#6C5A4C]">
                  {isCkb
                    ? 'ئیمەیڵەکەت بنووسە بۆ ناردنی لینکی دانانی وشەی نهێنی نوێ.'
                    : 'Enter your email address and we will send you a password reset link.'}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#9A6F2B]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {isCkb ? 'چوونەژوورەوەی پارێزراو' : 'Protected Studio Access'}
                  </span>
                </div>
                <h2 className="mt-1.5 text-[22px] font-bold text-[#24160F]">
                  {mode === 'signin'
                    ? isCkb
                      ? 'بچۆرە ناو هەژمارەکەت'
                      : 'Sign In to Your Studio'
                    : mode === 'signup'
                    ? isCkb
                      ? 'دروستکردنی هەژماری نوێ'
                      : 'Create Your Free Account'
                    : isCkb
                    ? 'چوونەژوورەوە بێ وشەی نهێنی'
                    : 'Passwordless Magic Link'}
                </h2>
                <p className="mt-1 text-[13px] text-[#6C5A4C]">
                  {mode === 'signin'
                    ? isCkb
                      ? 'بە Google یان ئیمەیڵ و وشەی نهێنی بچۆرە ناو ستۆدیۆی مێنووەکانت.'
                      : 'Access your private menus, QR codes, and studio profile.'
                    : mode === 'signup'
                    ? isCkb
                      ? 'هەژمارێکی نوێ دروست بکە و لە ماوەی چەند خولەکێکدا یەکەم مێنووت بڵاوبکەرەوە.'
                      : 'Register in seconds and start building your digital menu.'
                    : isCkb
                    ? 'لینکێکی یەکجار-بەکارهێنان دەنێرین بۆ ئیمەیڵەکەت بۆ چوونەژوورەوەی خێرا.'
                    : 'We will email you a secure one-click link to sign straight in.'}
                </p>

                {/* Method Switcher */}
                <div
                  role="tablist"
                  aria-label={isCkb ? 'شێوازی چوونەژوورەوە' : 'Sign-in methods'}
                  className="mt-4 grid grid-cols-3 gap-1 rounded-xl border border-[#E6DCCD] bg-[#F3ECE1] p-1 sm:mt-5 sm:gap-1.5"
                >
                  {tabs.map((tab) => {
                    const active = mode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => switchMode(tab.id)}
                        className={`min-h-[38px] truncate rounded-lg px-1.5 py-2 text-[11.5px] font-semibold whitespace-nowrap transition-all sm:px-2.5 sm:text-[12.5px] ${
                          active
                            ? 'bg-[#21130C] text-[#FAF0DD] shadow-xs'
                            : 'text-[#5C493C] hover:text-[#24160F]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Google Sign-In */}
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={googleSubmitting || submitting}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#D8C8B2] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#24160F] shadow-xs transition-colors hover:bg-[#F7F1E7] disabled:opacity-60"
                >
                  {googleSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#A67B35]" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span className="truncate">
                    {isCkb ? 'بەردەوامبوون بە هەژماری Google' : 'Continue with Google'}
                  </span>
                </button>

                {/* Divider */}
                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E6DCCD]" />
                  <span className="text-[11.5px] font-medium text-[#8C7968]">
                    {isCkb ? 'یان بە ئیمەیڵ' : 'or continue with email'}
                  </span>
                  <div className="h-px flex-1 bg-[#E6DCCD]" />
                </div>
              </>
            )}

            {/* Email / Password / Magic Link Form */}
            <form onSubmit={handleFormSubmit} className="space-y-3.5" noValidate>
              {mode === 'signup' && (
                <label className="block space-y-1.5 text-[12.5px] font-medium text-[#4E3C30]">
                  <span>{isCkb ? 'ناوی تەواو یان ناوی براند' : 'Full Name or Brand'}</span>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94806F]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={
                        isCkb
                          ? 'بۆ نموونە: چێشتخانەی زاگرۆس'
                          : 'e.g. Aras Karim or Zagros Grill'
                      }
                      autoComplete="name"
                      maxLength={80}
                      className="min-h-[44px] w-full rounded-xl border border-[#D9CBB6] bg-white py-2.5 ps-10 pe-3.5 text-[14px] text-[#24160F] placeholder:text-[#A49382] focus:border-[#B0843B] focus:outline-none sm:text-[13.5px]"
                    />
                  </div>
                </label>
              )}

              <label className="block space-y-1.5 text-[12.5px] font-medium text-[#4E3C30]">
                <span>{isCkb ? 'ناونیشانی ئیمەیڵ' : 'Email Address'}</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94806F]" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@restaurant.com"
                    autoComplete="email"
                    className="min-h-[44px] w-full rounded-xl border border-[#D9CBB6] bg-white py-2.5 ps-10 pe-3.5 text-start text-[14px] text-[#24160F] placeholder:text-[#A49382] focus:border-[#B0843B] focus:outline-none sm:text-[13.5px]"
                  />
                </div>
              </label>

              {(mode === 'signin' || mode === 'signup') && (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                    <label htmlFor="gate-password-input" className="font-medium text-[#4E3C30]">
                      {isCkb ? 'وشەی نهێنی' : 'Password'}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="text-[12px] font-medium text-[#9A6F2B] hover:text-[#6E4D19]"
                      >
                        {isCkb ? 'وشەی نهێنیت لەبیرکردووە؟' : 'Forgot password?'}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94806F]" />
                    <input
                      id="gate-password-input"
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isCkb ? 'لانیکەم ٦ پیت یان ژمارە' : 'At least 6 characters'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      className="min-h-[44px] w-full rounded-xl border border-[#D9CBB6] bg-white py-2.5 ps-10 pe-11 text-start text-[14px] text-[#24160F] placeholder:text-[#A49382] focus:border-[#B0843B] focus:outline-none sm:text-[13.5px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? isCkb
                            ? 'شاردنەوەی وشەی نهێنی'
                            : 'Hide password'
                          : isCkb
                          ? 'پیشاندانی وشەی نهێنی'
                          : 'Show password'
                      }
                      className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8C7968] hover:text-[#24160F]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#E6C0BC] bg-[#FDF1F0] px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-[#8E2A22]"
                >
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-[#B9D8C4] bg-[#EEF7F1] px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-[#225838]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || googleSubmitting}
                className="btn-brass mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[13.5px] font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : mode === 'magic' ? (
                  <Link2 className="h-4 w-4" />
                ) : null}
                <span>
                  {mode === 'signin'
                    ? isCkb
                      ? 'چوونەژوورەوە بۆ ستۆدیۆ'
                      : 'Sign In to Studio'
                    : mode === 'signup'
                    ? isCkb
                      ? 'دروستکردنی هەژماری نوێ'
                      : 'Create Free Account'
                    : mode === 'magic'
                    ? isCkb
                      ? 'ناردنی لینکی چوونەژوورەوە'
                      : 'Send Magic Sign-In Link'
                    : isCkb
                    ? 'ناردنی لینکی گەڕاندنەوە'
                    : 'Send Password Reset Link'}
                </span>
              </button>
            </form>

            {mode !== 'reset' && (
              <p className="mt-4 text-center text-[12.5px] text-[#7D6A59]">
                {mode === 'signin' ? (
                  <>
                    {isCkb ? 'هەژمارت نییە؟ ' : "Don't have an account? "}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-[#9A6F2B] hover:underline"
                    >
                      {isCkb ? 'هەژمارێکی نوێ دروست بکە' : 'Create one now'}
                    </button>
                  </>
                ) : (
                  <>
                    {isCkb ? 'پێشتر هەژمارت هەیە؟ ' : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-semibold text-[#9A6F2B] hover:underline"
                    >
                      {isCkb ? 'بچۆرە ژوورەوە' : 'Sign in'}
                    </button>
                  </>
                )}
              </p>
            )}
          </section>
        </div>
      </main>

      {/* Footer with Creator & KRD GROUP Official Link */}
      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-4 text-center text-[12px] text-[#7D6A59]">
        <span>
          {isCkb ? 'دروستکەر:' : 'Created by'}{' '}
          <strong dir="ltr" className="font-semibold text-[#3D2B20]">
            {CREATOR_NAME}
          </strong>
        </span>
        <span aria-hidden="true" className="text-[#C8B59B]">
          ·
        </span>
        <a
          href={KRD_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="inline-flex items-center gap-1 font-mono font-semibold text-[#9A6F2B] hover:text-[#6E4D19] hover:underline"
        >
          <span>https://krdgroup.dev</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <span aria-hidden="true" className="text-[#C8B59B]">
          ·
        </span>
        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          className="font-medium text-[#5A483B] hover:text-[#24160F] hover:underline"
        >
          {isCkb ? 'دەربارەی KRD GROUP' : 'About KRD GROUP'}
        </button>
      </footer>

      <AboutModal open={aboutOpen} language={language} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
