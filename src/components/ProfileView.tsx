import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Building2,
  Camera,
  CheckCircle2,
  Cloud,
  Crown,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import type {
  AppLanguage,
  CurrencyCode,
  DigitalMenu,
  WorkspaceProfile,
} from '../types';
import { getDict } from '../utils/i18n';
import { maskLicenseKey } from '../utils/licenses';
import {
  changeAccountPassword,
  formatAuthErrorMessage,
  resendVerificationEmail,
} from '../lib/firebase';

export type ProfileEditableFields = Pick<
  Partial<WorkspaceProfile>,
  'displayName' | 'businessName' | 'phone' | 'city' | 'bio' | 'photoUrl' | 'language' | 'currency'
>;

interface ProfileViewProps {
  profile: WorkspaceProfile;
  menus: DigitalMenu[];
  user: User;
  onSaveProfile: (partial: ProfileEditableFields) => void;
  onSignOut: () => void;
  onOpenPlans: () => void;
}

const KURDISTAN_CITIES_CKB = ['هەولێر', 'سلێمانی', 'دهۆک', 'کەرکوک', 'هەڵەبجە'];
const KURDISTAN_CITIES_EN = ['Erbil', 'Sulaymaniyah', 'Duhok', 'Kirkuk', 'Halabja'];

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'KR';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function ProfileView({
  profile,
  menus,
  user,
  onSaveProfile,
  onSignOut,
  onOpenPlans,
}: ProfileViewProps) {
  const isCkb = profile.language === 'ckb';
  const dict = getDict(profile.language);

  // Editable form fields
  const [displayName, setDisplayName] = useState(
    profile.displayName || user?.displayName || ''
  );
  const [businessName, setBusinessName] = useState(profile.businessName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [city, setCity] = useState(profile.city || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl || user?.photoURL || '');
  const [language, setLanguage] = useState<AppLanguage>(profile.language);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [photoUrlError, setPhotoUrlError] = useState<string | null>(null);

  // Verification email state
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // Change password state (only for password provider accounts)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdStatus, setPwdStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Sync form when profile reloads (e.g. after sign-in / sign-out)
  useEffect(() => {
    setDisplayName(profile.displayName || user?.displayName || '');
    setBusinessName(profile.businessName || '');
    setPhone(profile.phone || '');
    setCity(profile.city || '');
    setBio(profile.bio || '');
    setPhotoUrl(profile.photoUrl || user?.photoURL || '');
    setLanguage(profile.language);
    setCurrency(profile.currency);
    setAvatarBroken(false);
  }, [
    profile.uid,
    profile.displayName,
    profile.businessName,
    profile.phone,
    profile.city,
    profile.bio,
    profile.photoUrl,
    profile.language,
    profile.currency,
    user?.displayName,
    user?.photoURL,
  ]);

  const totalProducts = useMemo(
    () => menus.reduce((acc, m) => acc + m.items.length, 0),
    [menus]
  );
  const totalViews = useMemo(
    () => menus.reduce((acc, m) => acc + (m.views || 0), 0),
    [menus]
  );

  const effectiveAvatar =
    !avatarBroken && photoUrl.trim() && /^https:\/\/.*/.test(photoUrl.trim())
      ? photoUrl.trim()
      : !avatarBroken && user?.photoURL
      ? user.photoURL
      : '';

  const providerIds = useMemo(
    () => new Set((user?.providerData ?? []).map((p) => p.providerId)),
    [user]
  );
  const hasPasswordProvider = providerIds.has('password');
  const hasGoogleProvider = providerIds.has('google.com');

  const citySuggestions = isCkb ? KURDISTAN_CITIES_CKB : KURDISTAN_CITIES_EN;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPhotoUrlError(null);

    const trimmedPhoto = photoUrl.trim();
    if (trimmedPhoto && !/^https:\/\/.+/.test(trimmedPhoto)) {
      setPhotoUrlError(
        isCkb
          ? 'لینکی وێنەی پڕۆفایل دەبێت بە https:// دەست پێ بکات.'
          : 'Profile photo URL must start with https://'
      );
      return;
    }

    onSaveProfile({
      displayName: displayName.trim().slice(0, 80),
      businessName: (businessName.trim() || 'KRD Menu Studio').slice(0, 100),
      phone: phone.trim().slice(0, 40),
      city: city.trim().slice(0, 80),
      bio: bio.trim().slice(0, 240),
      photoUrl: trimmedPhoto.slice(0, 500),
      language,
      currency,
    });

    setSaveFeedback(
      isCkb ? 'زانیارییەکانی پڕۆفایلەکەت بە سەرکەوتوویی پاشەکەوت کران.' : 'Profile changes saved successfully.'
    );
    window.setTimeout(() => setSaveFeedback(null), 3500);
  };

  const handleResendVerification = async () => {
    if (sendingVerification) return;
    setSendingVerification(true);
    setVerificationFeedback(null);
    try {
      await resendVerificationEmail();
      setVerificationFeedback(
        isCkb
          ? 'ئیمەیڵی پشتڕاستکردنەوە نێردرا. تکایە سندوقی ئیمەیڵەکەت بپشکنە.'
          : 'Verification email sent. Please check your inbox.'
      );
    } catch (err) {
      setVerificationFeedback(formatAuthErrorMessage(err, profile.language));
    } finally {
      setSendingVerification(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdSubmitting) return;
    setPwdStatus(null);

    if (newPassword.length < 6) {
      setPwdStatus({
        type: 'error',
        message: isCkb
          ? 'وشەی نهێنی نوێ پێویستە لانیکەم ٦ پیت یان ژمارە بێت.'
          : 'New password must be at least 6 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdStatus({
        type: 'error',
        message: isCkb
          ? 'وشەی نهێنی نوێ و دووپاتکردنەوەکەی یەک ناگرنەوە.'
          : 'New password and confirmation do not match.',
      });
      return;
    }

    setPwdSubmitting(true);
    try {
      await changeAccountPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdStatus({
        type: 'success',
        message: isCkb
          ? 'وشەی نهێنی هەژمارەکەت بە سەرکەوتوویی گۆڕدرا.'
          : 'Your password has been updated successfully.',
      });
    } catch (err) {
      setPwdStatus({
        type: 'error',
        message: formatAuthErrorMessage(err, profile.language),
      });
    } finally {
      setPwdSubmitting(false);
    }
  };

  const headerName = displayName.trim() || profile.businessName || 'KRD Menu Studio';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#24160F]">{dict.nav.profile}</h1>
          <p className="mt-0.5 text-[13px] text-[#6C5A4C]">
            {isCkb
              ? 'زانیارییەکانی هەژمار، ناسنامەی براند و شێوازەکانی چوونەژوورەوە لە یەک شوێندا بەڕێوە ببە.'
              : 'Manage your studio identity, contact details, active license, and sign-in security.'}
          </p>
        </div>
      </div>

      {/* Hero Identity Card */}
      <section
        className="rounded-2xl border border-[#B0843B]/45 bg-[#21130C] p-6 text-[#FAF3E6] shadow-sm"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 15%, rgba(212,167,84,0.18) 0%, rgba(33,19,12,0) 52%), linear-gradient(135deg, #26160E 0%, #190E08 100%)',
        }}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#DFB86B]/60 bg-[#352014] shadow-md">
              {effectiveAvatar ? (
                <img
                  src={effectiveAvatar}
                  alt={headerName}
                  onError={() => setAvatarBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif-luxury text-[24px] font-bold text-[#E9C87F]">
                  {getInitials(headerName)}
                </div>
              )}
            </div>

            {/* Identity Metadata */}
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="truncate font-serif-luxury text-[22px] font-bold text-[#FAF0DD]">
                  {headerName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#DFB86B]/40 bg-[#B0843B]/20 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#F1D392]">
                  <Crown className="h-3 w-3" />
                  <span>{dict.plans[profile.plan]}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#D3C1AA]">
                {profile.businessName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-[#DFB86B]" />
                    <span>{profile.businessName}</span>
                  </span>
                )}
                {profile.city && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#DFB86B]" />
                    <span>{profile.city}</span>
                  </span>
                )}
                {user?.email && (
                  <span dir="ltr" className="inline-flex items-center gap-1.5 font-mono text-[12px]">
                    <Mail className="h-3.5 w-3.5 text-[#DFB86B]" />
                    <span>{user.email}</span>
                  </span>
                )}
              </div>

              {/* Email Verification State */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[12px]">
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1.5 text-[#8DD4A6]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isCkb ? 'ئیمەیڵ پشتڕاستکراوەتەوە' : 'Email Verified'}</span>
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[#F0BE73]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>
                        {isCkb ? 'ئیمەیڵ هێشتا پشتڕاست نەکراوەتەوە' : 'Email not verified yet'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleResendVerification()}
                      disabled={sendingVerification}
                      className="rounded-lg border border-[#DFB86B]/45 bg-[#B0843B]/20 px-2.5 py-1 text-[11.5px] font-medium text-[#FAF0DD] hover:bg-[#B0843B]/35 disabled:opacity-60"
                    >
                      {sendingVerification
                        ? isCkb
                          ? 'دەنێردرێت...'
                          : 'Sending...'
                        : isCkb
                        ? 'ناردنەوەی ئیمەیڵی پشتڕاستکردنەوە'
                        : 'Resend verification email'}
                    </button>
                  </div>
                )}
              </div>

              {verificationFeedback && (
                <p className="text-[12px] text-[#F1D392]">{verificationFeedback}</p>
              )}
            </div>
          </div>

          {/* Primary Account Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenPlans}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFB86B]/45 bg-white/6 px-4 py-2.5 text-[12.5px] font-medium text-[#FAF0DD] transition-colors hover:bg-white/12"
            >
              <KeyRound className="h-4 w-4 text-[#DFB86B]" />
              <span>
                {profile.activeLicenseKey
                  ? maskLicenseKey(profile.activeLicenseKey)
                  : dict.plans.managePlan}
              </span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 rounded-xl border border-white/18 bg-white/8 px-4 py-2.5 text-[12.5px] font-medium text-[#FAF0DD] transition-colors hover:bg-white/15"
            >
              <LogOut className="h-4 w-4 text-[#DFB86B]" />
              <span>{dict.auth.signOut}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Compact Studio KPI Summary */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: dict.kpis.activeMenus,
            value: String(menus.length),
            icon: ScrollText,
          },
          {
            label: dict.kpis.totalProducts,
            value: String(totalProducts),
            icon: ShoppingBag,
          },
          {
            label: dict.kpis.totalViews,
            value: totalViews.toLocaleString('en-US'),
            icon: Eye,
          },
          {
            label: isCkb ? 'دۆخی پاشەکەوت' : 'Sync Mode',
            value: isCkb ? 'هەور (Cloud)' : 'Cloud Active',
            icon: Cloud,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4"
            >
              <div className="min-w-0">
                <div className="truncate text-[12px] text-[#7D6A59]">{stat.label}</div>
                <div className="mt-1 font-mono-nums text-[18px] font-bold text-[#24160F] tabular-nums">
                  {stat.value}
                </div>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3ECE1] text-[#9A6F2B]">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Grid: Edit Profile Form (Left 7 cols) + Security & Methods (Right 5 cols) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="space-y-5 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#EDE4D7] pb-4">
            <div>
              <h2 className="text-[17px] font-bold text-[#24160F]">
                {isCkb ? 'زانیارییەکانی پڕۆفایل و براند' : 'Profile & Brand Details'}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#7D6A59]">
                {isCkb
                  ? 'ئەم زانیارییانە ناسنامەی هەژمار و ستۆدیۆکەت ڕێکدەخەن.'
                  : 'Keep your personal profile and studio branding up to date.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span className="inline-flex items-center gap-1.5">
                <UserIcon className="h-3.5 w-3.5 text-[#A67B35]" />
                {isCkb ? 'ناوی تەواو' : 'Full Name'}
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder={isCkb ? 'ناوی خۆت بنووسە' : 'Your display name'}
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#A67B35]" />
                {isCkb ? 'ناوی چێشتخانە / براند' : 'Business / Brand Name'}
              </span>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                maxLength={100}
                placeholder="KRD Menu Studio"
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#A67B35]" />
                {isCkb ? 'ژمارەی مۆبایل' : 'Phone Number'}
              </span>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={40}
                placeholder="+964 750 000 0000"
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-start text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#A67B35]" />
                  {isCkb ? 'شار' : 'City'}
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={80}
                  placeholder={isCkb ? 'بۆ نموونە: هەولێر' : 'e.g. Erbil'}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
                />
              </label>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {citySuggestions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      city === c
                        ? 'border-[#B0843B] bg-[#21130C] text-[#FAF0DD]'
                        : 'border-[#E2D6C5] bg-white text-[#6C5A4C] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
            <div className="flex items-center justify-between">
              <span>{isCkb ? 'دەربارەی خۆت یان براندەکەت' : 'Short Bio'}</span>
              <span dir="ltr" className="font-mono-nums text-[11px] text-[#8F7C6B]">
                {bio.length} / 240
              </span>
            </div>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={240}
              placeholder={
                isCkb
                  ? 'کورتەیەک دەربارەی چێشتخانە، کافی یان خزمەتگوزارییەکانت...'
                  : 'A short introduction about your hospitality brand or culinary craft...'
              }
              className="w-full resize-none rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-[13.5px] text-[#24160F] focus:border-[#B0843B] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
            <span className="inline-flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5 text-[#A67B35]" />
              {isCkb ? 'لینکی وێنەی پڕۆفایل (ئارەزوومەندانە)' : 'Avatar Image URL (Optional)'}
            </span>
            <input
              type="url"
              dir="ltr"
              value={photoUrl}
              onChange={(e) => {
                setPhotoUrl(e.target.value);
                setAvatarBroken(false);
                if (photoUrlError) setPhotoUrlError(null);
              }}
              maxLength={500}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2.5 text-start text-[13px] text-[#24160F] placeholder:text-[#A49382] focus:border-[#B0843B] focus:outline-none"
            />
            {photoUrlError && (
              <span className="block text-[12px] text-[#8E2A22]">{photoUrlError}</span>
            )}
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[#A67B35]" />
                {dict.editor.language}
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px] text-[#24160F]"
              >
                <option value="ckb">کوردی (سۆرانی)</option>
                <option value="en">English</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-[12.5px] font-medium text-[#5A483B]">
              <span>{dict.editor.currency}</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3 py-2.5 text-[13px] text-[#24160F]"
              >
                <option value="IQD">IQD (دینار)</option>
                <option value="USD">USD ($)</option>
              </select>
            </label>
          </div>

          {saveFeedback && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-[#B9D8C4] bg-[#EEF7F1] px-3.5 py-2.5 text-[13px] font-medium text-[#225838]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{saveFeedback}</span>
            </div>
          )}

          <div className="flex justify-end border-t border-[#EDE4D7] pt-4">
            <button
              type="submit"
              className="btn-brass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13.5px] font-semibold"
            >
              <Save className="h-4 w-4" />
              <span>{isCkb ? 'پاشەکەوتکردنی پڕۆفایل' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>

        {/* Right Column: Security, Connected Methods & Password */}
        <div className="space-y-5 lg:col-span-5">
          {/* Connected Sign-In Methods Card */}
          <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#21130C] text-[#DFB86B]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-[16px] font-bold text-[#24160F]">
                  {isCkb ? 'شێوازەکانی چوونەژوورەوە و ئاسایش' : 'Sign-In Methods & Security'}
                </h2>
                <p className="text-[12px] text-[#7D6A59]">
                  {isCkb
                    ? 'هەژمارەکەت بە Firebase Auth پارێزراوە'
                    : 'Protected by Firebase Authentication'}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[#E6DCCD] bg-white px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F1E9] text-[13px] font-bold text-[#24160F]">
                    G
                  </span>
                  <div>
                    <div className="text-[13px] font-semibold text-[#24160F]">Google</div>
                    <div className="text-[11.5px] text-[#7D6A59]">
                      {hasGoogleProvider
                        ? isCkb
                          ? 'پەیوەستکراوە'
                          : 'Connected'
                        : isCkb
                        ? 'پەیوەست نەکراوە'
                        : 'Not linked'}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11.5px] font-semibold ${
                    hasGoogleProvider ? 'text-[#22643D]' : 'text-[#9A8877]'
                  }`}
                >
                  {hasGoogleProvider ? (isCkb ? 'چالاک' : 'Active') : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E6DCCD] bg-white px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F1E9] text-[#9A6F2B]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[13px] font-semibold text-[#24160F]">
                      {isCkb ? 'ئیمەیڵ و وشەی نهێنی' : 'Email & Password'}
                    </div>
                    <div className="text-[11.5px] text-[#7D6A59]">
                      {hasPasswordProvider
                        ? isCkb
                          ? 'پەیوەستکراوە'
                          : 'Connected'
                        : isCkb
                        ? 'پەیوەست نەکراوە'
                        : 'Not linked'}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11.5px] font-semibold ${
                    hasPasswordProvider ? 'text-[#22643D]' : 'text-[#9A8877]'
                  }`}
                >
                  {hasPasswordProvider ? (isCkb ? 'چالاک' : 'Active') : '—'}
                </span>
              </div>

              <div className="rounded-xl border border-[#EDE4D7] bg-[#F7F2EA] px-3.5 py-2.5 text-[12px] text-[#6C5A4C]">
                <span className="font-medium text-[#4A382C]">
                  {isCkb ? 'ناسنامەی هەژمار (UID): ' : 'Account ID: '}
                </span>
                <span dir="ltr" className="font-mono text-[11.5px]">
                  {user.uid.slice(0, 12)}…
                </span>
              </div>
            </div>
          </div>

          {/* Inline Change Password Form (for Email/Password accounts) */}
          {hasPasswordProvider && (
            <form
              onSubmit={handlePasswordChange}
              className="space-y-3.5 rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#A67B35]" />
                  <h3 className="text-[15px] font-bold text-[#24160F]">
                    {isCkb ? 'گۆڕینی وشەی نهێنی' : 'Change Password'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPwdFields((prev) => !prev)}
                  className="text-[#8C7968] hover:text-[#24160F]"
                  aria-label={isCkb ? 'پیشاندانی وشەی نهێنی' : 'Toggle password visibility'}
                >
                  {showPwdFields ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                <span>{isCkb ? 'وشەی نهێنی ئێستا' : 'Current Password'}</span>
                <input
                  type={showPwdFields ? 'text' : 'password'}
                  dir="ltr"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2 text-start text-[13px] focus:border-[#B0843B] focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                <span>{isCkb ? 'وشەی نهێنی نوێ' : 'New Password'}</span>
                <input
                  type={showPwdFields ? 'text' : 'password'}
                  dir="ltr"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2 text-start text-[13px] focus:border-[#B0843B] focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-[12px] font-medium text-[#5A483B]">
                <span>{isCkb ? 'دووپاتکردنەوەی وشەی نهێنی نوێ' : 'Confirm New Password'}</span>
                <input
                  type={showPwdFields ? 'text' : 'password'}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-[#D9CBB6] bg-white px-3.5 py-2 text-start text-[13px] focus:border-[#B0843B] focus:outline-none"
                />
              </label>

              {pwdStatus && (
                <div
                  role={pwdStatus.type === 'error' ? 'alert' : 'status'}
                  className={`rounded-xl border px-3 py-2 text-[12px] font-medium ${
                    pwdStatus.type === 'success'
                      ? 'border-[#B9D8C4] bg-[#EEF7F1] text-[#225838]'
                      : 'border-[#E6C0BC] bg-[#FDF1F0] text-[#8E2A22]'
                  }`}
                >
                  {pwdStatus.message}
                </div>
              )}

              <button
                type="submit"
                disabled={pwdSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C9B390] bg-[#21130C] py-2.5 text-[13px] font-semibold text-[#FAF0DD] hover:bg-[#311D13] disabled:opacity-60"
              >
                {pwdSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isCkb ? 'نوێکردنەوەی وشەی نهێنی' : 'Update Password'}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
