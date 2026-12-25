interface BrandMarkProps {
  compact?: boolean;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
  hideSubtitleOnMobile?: boolean;
}

export const BRAND_LOGO_URL = '/assets/aistudio/Luxury_Menova_Digital_Menu_Logo_6999846d.png';
export const BRAND_NAME = 'MENOVA';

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
          borderColor: light ? 'rgba(214, 175, 98, 0.65)' : 'rgba(155, 111, 41, 0.5)',
          backgroundColor: '#140A05',
        }}
      >
        <img
          src={BRAND_LOGO_URL}
          alt="MENOVA"
          className="h-full w-full object-cover"
        />
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div
            className={`truncate font-serif-luxury text-[15.5px] font-bold tracking-[0.06em] sm:text-[17px] ${titleColor}`}
          >
            MENOVA
          </div>
          <div
            className={`truncate text-[10px] tracking-[0.04em] uppercase sm:text-[10.5px] ${subColor} ${
              hideSubtitleOnMobile ? 'hidden sm:block' : ''
            }`}
          >
            Digital Menu Solution
          </div>
        </div>
      )}
    </div>
  );
}
