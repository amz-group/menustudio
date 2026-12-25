import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { BRAND_LOGO_URL } from './BrandMark';

interface PWAInstallButtonProps {
  language: AppLanguage;
  alwaysShowGuideFallback?: boolean;
  compactOnMobile?: boolean;
}

export function PWAInstallButton({
  language,
  alwaysShowGuideFallback = false,
  compactOnMobile = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Suppress button when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const isKurdish = language === 'ckb';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label={isKurdish ? 'دامەزراندنی ئەپ' : 'Install App'}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#C9A258] bg-[#FBF3E2] px-2.5 text-[12px] font-semibold text-[#5C3D0E] whitespace-nowrap transition-colors hover:bg-[#F3E3C2] sm:h-auto sm:px-3 sm:py-2 sm:text-[12.5px]"
      >
        <Download className="h-3.5 w-3.5 shrink-0 text-[#A67B35]" />
        <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
          {isKurdish ? 'دامەزراندنی ئەپ' : 'Install App'}
        </span>
      </button>
    );
  }

  if (isIOS || alwaysShowGuideFallback) {
    const modal =
      showGuideModal && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
              onClick={() => setShowGuideModal(false)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#DFC9A4] bg-[#FCF9F4] p-5 shadow-2xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={BRAND_LOGO_URL}
                      alt="MENOVA"
                      className="h-11 w-11 shrink-0 rounded-full border border-[#D4B47A] bg-[#140A05] object-cover sm:h-12 sm:w-12"
                    />
                    <div className="min-w-0">
                      <h3 className="text-[15.5px] font-bold text-[#24160F] sm:text-[16px]">
                        {isKurdish ? 'دامەزراندنی MENOVA' : 'Install MENOVA'}
                      </h3>
                      <p className="text-[12px] text-[#7D6A59]">
                        {isKurdish ? 'بە شێوەی ئەپی سەربەخۆ (PWA)' : 'Standalone App Experience'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGuideModal(false)}
                    aria-label={isKurdish ? 'داخستن' : 'Close'}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#7D6A59] hover:bg-[#EFE6D8] hover:text-[#24160F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {isIOS ? (
                  <ol className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[#4F3E31]">
                    <li className="flex items-start gap-2">
                      <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#A67B35]" />
                      <span>
                        {isKurdish
                          ? '١. لە براوزەری Safari کلیک لە دوگمەی Share بکە.'
                          : '1. Tap the Share button in the Safari toolbar.'}
                      </span>
                    </li>
                    <li>
                      {isKurdish
                        ? '٢. بڕۆ خوارەوە و Add to Home Screen هەڵبژێرە.'
                        : '2. Scroll down and tap Add to Home Screen.'}
                    </li>
                    <li>
                      {isKurdish
                        ? '٣. کلیک لە Add بکە تا لۆگۆی MENOVA بچێتە سەر شاشەی سەرەکی.'
                        : '3. Tap Add to launch MENOVA from your home screen.'}
                    </li>
                  </ol>
                ) : (
                  <ol className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[#4F3E31]">
                    <li>
                      {isKurdish
                        ? '١. لە Chrome یان Edge کلیک لە ئایکۆنی دامەزراندن (Install) لە شریتی ناونیشان بکە.'
                        : '1. In Chrome or Edge, click the Install icon in the address bar (or browser menu).'}
                    </li>
                    <li>
                      {isKurdish
                        ? '٢. لە مۆبایل (Android / iOS) لە مێنووی براوزەر Add to Home Screen هەڵبژێرە.'
                        : '2. On mobile (Android / iOS), open the browser menu and select Add to Home Screen.'}
                    </li>
                  </ol>
                )}

                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="btn-brass mt-5 w-full rounded-xl py-2.5 text-[13px] font-semibold"
                >
                  {isKurdish ? 'تێگەیشتم' : 'Got it'}
                </button>
              </div>
            </div>,
            document.body
          )
        : null;

    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          aria-label={isKurdish ? 'دامەزراندنی ئەپ (PWA)' : 'Install App (PWA)'}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#E2D6C5] bg-white px-2.5 text-[12px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1] sm:h-auto sm:px-3 sm:py-2 sm:text-[12.5px]"
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#A67B35]" />
          <span className="hidden md:inline">
            {isKurdish ? 'دامەزراندنی ئەپ (PWA)' : 'Install App (PWA)'}
          </span>
          {!compactOnMobile && (
            <span className="md:hidden">{isKurdish ? 'ئەپ' : 'App'}</span>
          )}
        </button>
        {modal}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ language }: { language: AppLanguage }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-center gap-2 rounded-xl border border-[#D4A653] bg-[#21130C] px-3.5 py-2.5 text-[12.5px] font-medium text-[#FAF0DD] shadow-lg sm:inset-x-auto sm:start-4 sm:justify-start"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#DFB86B]" />
      <span>
        {language === 'ckb'
          ? 'ئینتەرنێت نەماوە — دۆخی ئۆفلاین چالاکە'
          : 'Offline Mode — Using cached studio data'}
      </span>
    </div>
  );
}
