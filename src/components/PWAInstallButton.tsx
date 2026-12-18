import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: AppLanguage;
  alwaysShowGuideFallback?: boolean;
}

export function PWAInstallButton({
  language,
  alwaysShowGuideFallback = false,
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
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A258] bg-[#FBF3E2] px-3 py-2 text-[12.5px] font-semibold text-[#5C3D0E] whitespace-nowrap transition-colors hover:bg-[#F3E3C2]"
      >
        <Download className="h-3.5 w-3.5 text-[#A67B35]" />
        <span>{isKurdish ? 'دامەزراندنی ئەپ' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS || alwaysShowGuideFallback) {
    const modal =
      showGuideModal && typeof document !== 'undefined'
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-sm rounded-2xl border border-[#DFC9A4] bg-[#FCF9F4] p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/pwa-192x192.png"
                      alt="KRD Menu Studio"
                      className="h-12 w-12 rounded-full border border-[#D4B47A] bg-[#120B07] object-cover"
                    />
                    <div>
                      <h3 className="text-[16px] font-bold text-[#24160F]">
                        {isKurdish ? 'دامەزراندنی KRD Menu Studio' : 'Install KRD Menu Studio'}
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
                    className="rounded-lg p-1 text-[#7D6A59] hover:bg-[#EFE6D8] hover:text-[#24160F]"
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
                        ? '٣. کلیک لە Add بکە تا لۆگۆی ستۆدیۆ بچێتە سەر شاشەی سەرەکی.'
                        : '3. Tap Add to launch KRD Menu Studio from your home screen.'}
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D6C5] bg-white px-3 py-2 text-[12.5px] font-medium text-[#3D2B20] whitespace-nowrap transition-colors hover:bg-[#F3ECE1]"
        >
          <Smartphone className="h-3.5 w-3.5 text-[#A67B35]" />
          <span className="hidden sm:inline">
            {isKurdish ? 'دامەزراندنی ئەپ (PWA)' : 'Install App (PWA)'}
          </span>
          <span className="sm:hidden">{isKurdish ? 'ئەپ' : 'App'}</span>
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
      className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl border border-[#D4A653] bg-[#21130C] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF0DD] shadow-lg"
    >
      <WifiOff className="h-4 w-4 text-[#DFB86B]" />
      <span>
        {language === 'ckb'
          ? 'ئینتەرنێت نەماوە — دۆخی ئۆفلاین چالاکە'
          : 'Offline Mode — Using cached studio data'}
      </span>
    </div>
  );
}
