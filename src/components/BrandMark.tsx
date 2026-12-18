interface BrandMarkProps {
  compact?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BRAND_LOGO_URL = '/pwa-192x192.png';

export function BrandMark({ compact = false, light = true, size = 'md' }: BrandMarkProps) {
  const titleColor = light ? 'text-[#FAF3E6]' : 'text-[#24160F]';
  const subColor = light ? 'text-[#C8B293]' : 'text-[#735E4D]';
  const dim =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';

  return (
    <div className="flex items-center gap-3 select-none">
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
            className={`font-serif-luxury text-[16px] font-bold tracking-tight whitespace-nowrap ${titleColor}`}
          >
            KRD Menu Studio
          </div>
          <div className={`text-[11px] whitespace-nowrap ${subColor}`}>
            Digital Menu Builder
          </div>
        </div>
      )}
    </div>
  );
}
