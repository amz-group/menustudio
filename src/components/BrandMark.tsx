interface BrandMarkProps {
  compact?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
  hideSubtitleOnMobile?: boolean;
}

export const BRAND_LOGO_URL = '/pwa-192x192.png';

export function BrandMark({
  compact = false,
  light = true,
  size = 'md',
  hideSubtitleOnMobile = false,
}: BrandMarkProps) {
  const titleColor = light ? 'text-[#FAF3E6]' : 'text-[#24160F]';
  const subColor = light ? 'text-[#C8B293]' : 'text-[#735E4D]';
  const dim =
    size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : size === 'sm' ? 'h-9 w-9' : 'h-10 w-10 sm:h-11 sm:w-11';

  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3 select-none">
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border shadow-sm ${dim}`}
        style={{
          borderColor: light ? 'rgba(214, 175, 98, 0.55)' : 'rgba(155, 111, 41, 0.45)',
          backgroundColor: '#120B07',
        }}
      >
        <img
          src={BRAND_LOGO_URL}
          alt="KRD Menu Studio"
          className="h-full w-full object-cover"
        />
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div
            className={`truncate font-serif-luxury text-[14.5px] font-bold tracking-tight sm:text-[16px] ${titleColor}`}
          >
            KRD Menu Studio
          </div>
          <div
            className={`truncate text-[10.5px] sm:text-[11px] ${subColor} ${
              hideSubtitleOnMobile ? 'hidden sm:block' : ''
            }`}
          >
            Digital Menu Builder
          </div>
        </div>
      )}
    </div>
  );
}
