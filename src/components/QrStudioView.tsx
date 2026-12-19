import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Printer,
} from 'lucide-react';
import type { AppLanguage, DigitalMenu, PlanId } from '../types';
import { getDict } from '../utils/i18n';
import { getPlanLimits } from '../utils/plans';
import { DishVisual } from './DishVisual';

interface QrStudioViewProps {
  menus: DigitalMenu[];
  selectedMenu: DigitalMenu | null;
  language: AppLanguage;
  planId: PlanId;
  onSelectMenu: (menuId: string) => void;
  onOpenCustomerView: (menu: DigitalMenu) => void;
  onUpgradePrompt: () => void;
}

const QR_COLORS = ['#24160F', '#6B4817', '#1E3A2F', '#3C2324', '#0F172A'];

export function QrStudioView({
  menus,
  selectedMenu,
  language,
  planId,
  onSelectMenu,
  onOpenCustomerView,
  onUpgradePrompt,
}: QrStudioViewProps) {
  const dict = getDict(language);
  const limits = getPlanLimits(planId);
  const menu = selectedMenu ?? menus[0] ?? null;

  const [qrColor, setQrColor] = useState('#24160F');
  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [copied, setCopied] = useState(false);

  const menuUrl = menu
    ? typeof window !== 'undefined'
      ? `${window.location.origin}/?menu=${menu.slug}`
      : `https://krdmenu.studio/?menu=${menu.slug}`
    : '';

  useEffect(() => {
    if (!menuUrl) return;
    let active = true;
    QRCode.toDataURL(menuUrl, {
      width: 512,
      margin: 2,
      color: { dark: qrColor, light: '#FFFFFF' },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setPngUrl(url);
      })
      .catch((err) => console.error('QR PNG error:', err));

    QRCode.toString(menuUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: qrColor, light: '#FFFFFF' },
      errorCorrectionLevel: 'H',
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch((err) => console.error('QR SVG error:', err));

    return () => {
      active = false;
    };
  }, [menuUrl, qrColor]);

  if (!menu) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D5C5AD] bg-[#FCF9F4] p-10 text-center text-sm text-[#6C5A4C]">
        {dict.common.noResults}
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `krd-menu-${menu.slug}.png`;
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!limits.qrDownloadSvg) {
      onUpgradePrompt();
      return;
    }
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `krd-menu-${menu.slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-[#24160F] sm:text-[24px]">{dict.qr.title}</h1>
          <p className="mt-0.5 text-[13px] text-[#6C5A4C]">{dict.qr.subtitle}</p>
        </div>
        <select
          aria-label={dict.qr.selectMenu}
          value={menu.id}
          onChange={(e) => onSelectMenu(e.target.value)}
          className="w-full max-w-full rounded-xl border border-[#D9CBB6] bg-[#FCF9F4] px-3.5 py-2.5 text-[13px] font-medium text-[#24160F] sm:w-auto sm:min-w-[200px]"
        >
          {menus.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Main QR card */}
      <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE0D1] pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <DishVisual
              preset={menu.coverPreset}
              alt={menu.name}
              className="h-11 w-14 shrink-0 rounded-xl"
              iconClassName="h-5 w-5"
            />
            <div className="min-w-0">
              <div className="truncate text-[15.5px] font-bold text-[#24160F]">{menu.name}</div>
              <div className="text-[12px] text-[#7D6A59]">
                {dict.businessTypes[menu.businessType]} ·{' '}
                <span
                  className={
                    menu.status === 'published' ? 'text-[#2C6B46] font-medium' : 'text-[#9C6B16] font-medium'
                  }
                >
                  {menu.status === 'published' ? dict.status.published : dict.status.draft}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-[#6C5A4C]">{dict.qr.qrColor}:</span>
            {QR_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`QR color ${hex}`}
                onClick={() => setQrColor(hex)}
                className={`h-7 w-7 rounded-full border-2 ${
                  qrColor === hex ? 'border-[#B0843B] scale-110' : 'border-white shadow-xs'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px] items-center">
          {/* Printable QR table card */}
          <div className="qr-print-area flex flex-col items-center justify-center rounded-2xl border border-[#E6DCCD] bg-white p-5 sm:p-8">
            <div className="relative p-4 sm:p-5">
              {/* Four luxury gold corner brackets */}
              <span className="absolute start-0 top-0 h-7 w-7 rounded-ss-xl border-s-[3px] border-t-[3px] border-[#B0843B] sm:h-8 sm:w-8" />
              <span className="absolute end-0 top-0 h-7 w-7 rounded-se-xl border-e-[3px] border-t-[3px] border-[#B0843B] sm:h-8 sm:w-8" />
              <span className="absolute bottom-0 start-0 h-7 w-7 rounded-es-xl border-b-[3px] border-s-[3px] border-[#B0843B] sm:h-8 sm:w-8" />
              <span className="absolute bottom-0 end-0 h-7 w-7 rounded-ee-xl border-b-[3px] border-e-[3px] border-[#B0843B] sm:h-8 sm:w-8" />
              {pngUrl ? (
                <div className="relative h-44 w-44 sm:h-52 sm:w-52">
                  <img
                    src={pngUrl}
                    alt={`QR Code for ${menu.name}`}
                    className="h-full w-full rounded-lg"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#B0843B] bg-[#FCF9F4] shadow-sm sm:h-11 sm:w-11"
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none">
                        <path
                          d="M7 22h18M9 22a7 7 0 0 1 14 0"
                          stroke="#8C6322"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <circle cx="16" cy="13" r="1.6" fill="#8C6322" />
                        <path d="M5.5 24.5h21" stroke="#8C6322" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-44 w-44 items-center justify-center text-xs text-[#8F7C6B] sm:h-52 sm:w-52">
                  ...
                </div>
              )}
            </div>
            <div className="mt-4 text-center">
              <div className="font-serif-luxury text-[16px] font-bold text-[#24160F] sm:text-[17px]">
                {menu.name}
              </div>
              <div className="mt-0.5 text-[12px] text-[#7D6A59]">{dict.qr.scanPrompt}</div>
            </div>
          </div>

          {/* Actions rail */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="btn-brass flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-[13.5px] font-semibold"
            >
              <Download className="h-4 w-4" />
              <span>{dict.qr.downloadPng}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5C5AD] bg-white px-4 py-3 text-[13.5px] font-medium text-[#24160F] hover:bg-[#F3ECE1]"
            >
              {limits.qrDownloadSvg ? (
                <Download className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4 text-[#9B6F29]" />
              )}
              <span>{dict.qr.downloadSvg}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5C5AD] bg-white px-4 py-3 text-[13.5px] font-medium text-[#24160F] hover:bg-[#F3ECE1]"
            >
              <Printer className="h-4 w-4" />
              <span>{dict.qr.printCard}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5C5AD] bg-white px-4 py-3 text-[13.5px] font-medium text-[#24160F] hover:bg-[#F3ECE1]"
            >
              {copied ? <Check className="h-4 w-4 text-[#2C6B46]" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? dict.qr.copied : dict.qr.copyLink}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenCustomerView(menu)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5C5AD] bg-[#F5ECDE] px-4 py-3 text-[13.5px] font-medium text-[#4A3211] hover:bg-[#EDE0CC]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{dict.qr.openMenu}</span>
            </button>
          </div>
        </div>

        {/* Shareable link strip */}
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#E0D4C1] bg-white px-4 py-2.5">
          <span
            className="min-w-0 flex-1 truncate font-mono-nums text-[12.5px] text-[#5A483B]"
            dir="ltr"
          >
            {menuUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={dict.qr.copyLink}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6C5A4C] hover:bg-[#F3ECE1]"
          >
            {copied ? <Check className="h-4 w-4 text-[#2C6B46]" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
