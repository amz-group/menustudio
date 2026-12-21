import { useEffect, useState } from 'react';
import {
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  Flame,
  Salad,
  Sandwich,
  Soup,
  UtensilsCrossed,
} from 'lucide-react';
import type { BusinessType, ImagePreset } from '../types';
import { isValidImageSource } from '../utils/imageUpload';
import heroCafeImg from '../assets/images/hero_cafe_espresso_1797858539299.jpg';
import heroRestaurantImg from '../assets/images/hero_restaurant_grill_1797858542411.jpg';
import heroSweetsImg from '../assets/images/hero_sweets_patisserie_1797858539229.jpg';

interface PresetStyle {
  bg: string;
  accent: string;
  labelKu: string;
  labelEn: string;
  icon: typeof Flame;
  coverPhoto: string;
}

export const IMAGE_PRESETS: Record<ImagePreset, PresetStyle> = {
  steak: {
    bg: 'radial-gradient(circle at 30% 25%, #80482A 0%, #3E1D11 52%, #1D0F0A 100%)',
    accent: '#E3BA72',
    labelKu: 'ستەیک',
    labelEn: 'Steak',
    icon: Flame,
    coverPhoto: heroRestaurantImg,
  },
  kebab: {
    bg: 'radial-gradient(circle at 68% 28%, #8F4423 0%, #4A1F10 54%, #1F0E09 100%)',
    accent: '#E7B96B',
    labelKu: 'کەباب',
    labelEn: 'Kebab',
    icon: Flame,
    coverPhoto: heroRestaurantImg,
  },
  pasta: {
    bg: 'radial-gradient(circle at 35% 30%, #B37B31 0%, #5B3815 58%, #27170A 100%)',
    accent: '#F5DA9A',
    labelKu: 'پاستا',
    labelEn: 'Pasta',
    icon: UtensilsCrossed,
    coverPhoto: heroRestaurantImg,
  },
  burger: {
    bg: 'radial-gradient(circle at 60% 25%, #9B5C2B 0%, #4C2A13 55%, #221208 100%)',
    accent: '#F0C77E',
    labelKu: 'برگەر',
    labelEn: 'Burger',
    icon: Sandwich,
    coverPhoto: heroRestaurantImg,
  },
  salad: {
    bg: 'radial-gradient(circle at 35% 30%, #466B43 0%, #243C23 58%, #121E12 100%)',
    accent: '#C9DFB0',
    labelKu: 'زەڵاتە',
    labelEn: 'Salad',
    icon: Salad,
    coverPhoto: heroRestaurantImg,
  },
  breakfast: {
    bg: 'radial-gradient(circle at 45% 28%, #B88642 0%, #65431C 58%, #2B1B0C 100%)',
    accent: '#F8E3B5',
    labelKu: 'نانی بەیانی',
    labelEn: 'Breakfast',
    icon: Soup,
    coverPhoto: heroSweetsImg,
  },
  cappuccino: {
    bg: 'radial-gradient(circle at 35% 25%, #8A5B3C 0%, #492C1B 55%, #21120B 100%)',
    accent: '#F2D6B8',
    labelKu: 'کاپوچینۆ',
    labelEn: 'Cappuccino',
    icon: Coffee,
    coverPhoto: heroCafeImg,
  },
  espresso: {
    bg: 'radial-gradient(circle at 50% 30%, #5C3824 0%, #2D1910 58%, #140B07 100%)',
    accent: '#DFB382',
    labelKu: 'ئێسپرێسۆ',
    labelEn: 'Espresso',
    icon: Coffee,
    coverPhoto: heroCafeImg,
  },
  iced_latte: {
    bg: 'radial-gradient(circle at 30% 25%, #A67950 0%, #5E3F28 55%, #271910 100%)',
    accent: '#F4DFC7',
    labelKu: 'ئایس لاتێ',
    labelEn: 'Iced Latte',
    icon: CupSoda,
    coverPhoto: heroCafeImg,
  },
  tea: {
    bg: 'radial-gradient(circle at 65% 25%, #934525 0%, #4F1F10 58%, #210E08 100%)',
    accent: '#F3C794',
    labelKu: 'چای کوردی',
    labelEn: 'Kurdish Tea',
    icon: CupSoda,
    coverPhoto: heroCafeImg,
  },
  cake: {
    bg: 'radial-gradient(circle at 35% 25%, #9C5A58 0%, #542B2D 55%, #261214 100%)',
    accent: '#F6D3C9',
    labelKu: 'کێک',
    labelEn: 'Cake',
    icon: CakeSlice,
    coverPhoto: heroSweetsImg,
  },
  baklava: {
    bg: 'radial-gradient(circle at 60% 28%, #9A742B 0%, #513B14 56%, #24190A 100%)',
    accent: '#E9CF84',
    labelKu: 'بەکلاوا',
    labelEn: 'Baklava',
    icon: CakeSlice,
    coverPhoto: heroSweetsImg,
  },
  kunafa: {
    bg: 'radial-gradient(circle at 40% 26%, #B46825 0%, #63340F 56%, #2A1608 100%)',
    accent: '#F8D492',
    labelKu: 'کۆنافا',
    labelEn: 'Kunafa',
    icon: Flame,
    coverPhoto: heroSweetsImg,
  },
  croissant: {
    bg: 'radial-gradient(circle at 45% 28%, #B07E43 0%, #62411D 56%, #291B0C 100%)',
    accent: '#F6DFBA',
    labelKu: 'کرۆسانت',
    labelEn: 'Croissant',
    icon: Croissant,
    coverPhoto: heroSweetsImg,
  },
};

export const IMAGE_PRESET_KEYS = Object.keys(IMAGE_PRESETS) as ImagePreset[];

export function getHeroCoverPhoto(preset: ImagePreset, businessType?: BusinessType): string {
  if (businessType === 'cafe') return heroCafeImg;
  if (businessType === 'sweets') return heroSweetsImg;
  if (businessType === 'restaurant') return heroRestaurantImg;
  return IMAGE_PRESETS[preset]?.coverPhoto ?? heroRestaurantImg;
}

interface DishVisualProps {
  preset: ImagePreset;
  imageUrl?: string;
  alt: string;
  className?: string;
  iconClassName?: string;
  showSheen?: boolean;
  variant?: 'item' | 'cover';
  businessType?: BusinessType;
}

export function DishVisual({
  preset,
  imageUrl,
  alt,
  className = '',
  iconClassName = 'w-6 h-6',
  showSheen = true,
  variant = 'item',
  businessType,
}: DishVisualProps) {
  const [failedUrl, setFailedUrl] = useState(false);

  const resolvedPhotoSrc = isValidImageSource(imageUrl)
    ? imageUrl
    : variant === 'cover'
    ? getHeroCoverPhoto(preset, businessType)
    : undefined;

  useEffect(() => {
    setFailedUrl(false);
  }, [resolvedPhotoSrc]);

  const config = IMAGE_PRESETS[preset] ?? IMAGE_PRESETS.steak;
  const Icon = config.icon;
  const hasValidUrl = Boolean(resolvedPhotoSrc && !failedUrl);

  if (hasValidUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#1D120C] ${className}`}>
        <img
          src={resolvedPhotoSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(true)}
          className="h-full w-full object-cover"
        />
        {showSheen && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: config.bg }}
      role="img"
      aria-label={alt}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-[74%] w-[74%] rounded-full border border-white/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-[52%] w-[52%] rounded-full border border-white/10"
      />
      {showSheen && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/12 via-transparent to-black/35"
        />
      )}
      <Icon
        className={`relative z-10 drop-shadow-sm ${iconClassName}`}
        style={{ color: config.accent }}
        strokeWidth={1.65}
      />
    </div>
  );
}
