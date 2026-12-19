import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  MessageCircle,
  MonitorSmartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../types';
import { BrandMark } from './BrandMark';

export const KRD_GROUP_URL = 'https://krdgroup.dev';
export const CREATOR_NAME = 'Mohammed Barzan Ali';

interface AboutContentProps {
  language: AppLanguage;
  compact?: boolean;
}

const TEAM_MEMBERS = [
  {
    name: 'Mohammed Barzan Ali',
    roleCkb: 'دروستکەری پلاتفۆرم · گەشەپێدەری Full Stack',
    roleEn: 'Platform Creator · Full Stack Developer',
    highlight: true,
  },
  {
    name: 'Zhala Karwan',
    roleCkb: 'ئەندامی تیمی گەشەپێدان · KRD GROUP',
    roleEn: 'Development Team · KRD GROUP',
    highlight: false,
  },
  {
    name: 'Anas Mohsen',
    roleCkb: 'ئەندامی تیمی گەشەپێدان · KRD GROUP',
    roleEn: 'Development Team · KRD GROUP',
    highlight: false,
  },
  {
    name: 'Rawen Ahmed',
    roleCkb: 'ئەندامی تیمی گەشەپێدان · KRD GROUP',
    roleEn: 'Development Team · KRD GROUP',
    highlight: false,
  },
];

export function AboutContent({ language, compact = false }: AboutContentProps) {
  const isCkb = language === 'ckb';

  const services = [
    {
      icon: Globe,
      title: isCkb ? 'وێبسایت و پلاتفۆرمی وێب' : 'Modern Websites & Web Platforms',
      desc: isCkb
        ? 'دروستکردنی وێبسایتی خێرا و سەردەمیانە بە دیزاینی تایبەت و ستانداردی نێودەوڵەتی.'
        : 'High-craft responsive websites and SaaS platforms engineered to international standards.',
    },
    {
      icon: MonitorSmartphone,
      title: isCkb ? 'سۆفتوێر و ئەپڵیکەیشن' : 'Software & Mobile Applications',
      desc: isCkb
        ? 'گەشەپێدانی ئەپڵیکەیشنی مۆبایل، بەرنامەی کارگێڕی و چارەسەری تایبەت بۆ کار و براندەکان.'
        : 'Custom mobile apps, software products, and tailored applications built for reliability.',
    },
    {
      icon: Layers,
      title: isCkb ? 'سیستەمی POS و دیجیتاڵ' : 'POS & Digital Business Systems',
      desc: isCkb
        ? 'سیستەمی بەڕێوەبردنی فرۆشتن (POS)، مێنووی دیجیتاڵی QR و ڕێکخستنی سیستەمی کار.'
        : 'Point-of-sale systems, digital QR menus, and modern workflow infrastructure.',
    },
    {
      icon: Cpu,
      title: isCkb ? 'تەکنەلۆژیای نوێ و داهێنان' : 'Innovative Digital Solutions',
      desc: isCkb
        ? 'بەکارهێنانی نوێترین تەکنەلۆژیا بۆ گۆڕینی بیرۆکەکان بۆ پڕۆژەی گەورە و کاریگەر.'
        : 'Modern engineering and continuous updates turning ambitious ideas into scalable products.',
    },
  ];

  const goals = isCkb
    ? [
        'بەکارهێنانی تەکنەلۆژیای نوێ و پێشکەوتوو',
        'داهێنان و نوێکاری بەردەوام لە بەرهەمەکاندا',
        'گەشەپێدانی سیستەمی دیجیتاڵی سەردەمیانە',
        'فێربوونی بەردەوام و بەرزکردنەوەی ئاستی کوالێتی',
        'دروستکردنی پڕۆژەی گەورە و کاری پڕۆفیشناڵ بە ستانداردی جیهانی',
      ]
    : [
        'Adopting new and modern technologies',
        'Continuous innovation and product updates',
        'Advanced digital system development',
        'Continuous learning and technical excellence',
        'Building large-scale projects and world-class professional work',
      ];

  return (
    <div className="space-y-6">
      {/* Hero Banner: KRD Menu Studio × KRD GROUP + Creator Credit */}
      <section
        className="rounded-2xl border border-[#B0843B]/45 bg-[#21130C] p-5 text-[#FAF3E6] shadow-sm sm:p-8"
        style={{
          backgroundImage:
            'radial-gradient(circle at 82% 16%, rgba(212,167,84,0.22) 0%, rgba(33,19,12,0) 54%), linear-gradient(135deg, #27160E 0%, #160C07 100%)',
        }}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="max-w-2xl space-y-3">
            <BrandMark size={compact ? 'md' : 'lg'} light />
            <div className="pt-1 text-[11.5px] font-semibold tracking-wider text-[#DFB86B] uppercase sm:text-[12px]">
              KRD GROUP · Kurdish Revolution in Development
            </div>
            <h2 className="font-serif-luxury text-[21px] leading-snug font-bold text-[#FAF0DD] sm:text-[28px]">
              {isCkb
                ? 'گرووپی KRD GROUP بۆ گەشەپێدانی سۆفتوێر و چارەسەری دیجیتاڵ'
                : 'KRD GROUP — Software & Digital Solutions'}
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#D7C6B0]">
              {isCkb
                ? 'گرووپی KRD GROUP تیمێکی پڕۆفیشناڵە لە بواری دروستکردنی وێبسایت، سۆفتوێر، ئەپڵیکەیشن، سیستەمی POS و چارەسەری دیجیتاڵی سەردەمیانە. ئێمە چارەسەری نوێ و داهێنەرانە بە کوالێتی بەرز و ستانداردی جیهانی پێشکەش دەکەین.'
                : 'KRD Group is a professional software and technology development team specializing in modern websites, applications, POS systems, and innovative digital solutions delivered with high quality and international standards.'}
            </p>
          </div>

          {/* Creator & Official Website Card */}
          <div className="w-full shrink-0 rounded-2xl border border-[#DFB86B]/35 bg-white/6 p-5 backdrop-blur-xs lg:w-[320px]">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#E5C17A]">
              <Code2 className="h-4 w-4" />
              <span>{isCkb ? 'دروستکەری پلاتفۆرم' : 'Created & Engineered By'}</span>
            </div>
            <div className="mt-2 font-serif-luxury text-[20px] font-bold text-[#FAF0DD]">
              <span dir="ltr" className="inline-block">
                {CREATOR_NAME}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#CBB89E]">
              {isCkb
                ? 'گەشەپێدەری Full Stack · ئەندامی سەرەکی لە KRD GROUP'
                : 'Full Stack Developer · Core Member at KRD GROUP'}
            </p>

            <a
              href={KRD_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-brass mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold"
            >
              <Globe className="h-4 w-4" />
              <span dir="ltr">krdgroup.dev</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Core Services Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {services.map((svc) => {
          const Icon = svc.icon;
          return (
            <div
              key={svc.title}
              className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 transition-colors hover:border-[#D4BE9B]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#21130C] text-[#DFB86B]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 text-[15.5px] font-bold text-[#24160F]">{svc.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#6C5A4C]">{svc.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Team & Goals Split */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* KRD GROUP Team */}
        <div className="rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3ECE1] text-[#9A6F2B]">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#24160F]">
                {isCkb ? 'تیمی KRD GROUP' : 'About the KRD GROUP Team'}
              </h3>
              <p className="text-[12px] text-[#7D6A59]">
                {isCkb
                  ? 'شوێنێک بۆ بونیادنانی بیرۆکەکانی گەشە و داهێنان'
                  : 'A place to build your ideas of growth and innovation'}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className={`flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 ${
                  member.highlight
                    ? 'border-[#C9A462] bg-[#FAF1DF]'
                    : 'border-[#EAE0D1] bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div
                    dir="ltr"
                    className="inline-block font-semibold text-[13.5px] text-[#24160F]"
                  >
                    {member.name}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#6C5A4C]">
                    {isCkb ? member.roleCkb : member.roleEn}
                  </div>
                </div>
                {member.highlight && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#21130C] px-2.5 py-1 text-[11px] font-semibold text-[#F0CE84]">
                    <Award className="h-3 w-3" />
                    <span>{isCkb ? 'دروستکەر' : 'Creator'}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Team Vision & Goals */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3ECE1] text-[#9A6F2B]">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-[#24160F]">
                  {isCkb ? 'ئامانج و دیدگای تیمەکە' : 'Goals & Vision'}
                </h3>
                <p className="text-[12px] text-[#7D6A59]">
                  {isCkb ? 'شۆڕشی کوردی لە گەشەپێداندا' : 'Kurdish Revolution in Development'}
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5 text-[13px] text-[#4E3C30]">
              {goals.map((goal) => (
                <li
                  key={goal}
                  className="flex items-start gap-2.5 rounded-xl border border-[#EFE6D8] bg-white px-3.5 py-2.5"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#B0843B]" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 space-y-2 border-t border-[#EAE0D1] pt-4 text-[12.5px] text-[#6C5A4C]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{isCkb ? 'وێبسایتی فەرمی تیمەکە:' : 'Official website:'}</span>
              <a
                href={KRD_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#9A6F2B] hover:text-[#6E4D19] hover:underline"
              >
                <span>https://krdgroup.dev</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {isCkb ? 'کڕینی پاکێج (واتسئاپ و هەموو ئەپەکان):' : 'Packages (WhatsApp & all apps):'}
              </span>
              <a
                href="https://wa.me/9647515329774"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#22643D] hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>0751 532 9774</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface AboutViewProps {
  language: AppLanguage;
}

export function AboutView({ language }: AboutViewProps) {
  const isCkb = language === 'ckb';
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#24160F]">
          {isCkb ? 'دەربارەی ئێمە' : 'About KRD Menu Studio & KRD GROUP'}
        </h1>
        <p className="mt-0.5 text-[13px] text-[#6C5A4C]">
          {isCkb
            ? 'زانیاری دەربارەی دروستکەر، تیمی گەشەپێدەران و پلاتفۆرمی فەرمی KRD GROUP.'
            : 'Meet the creator, engineering team, and vision behind KRD Menu Studio.'}
        </p>
      </div>
      <AboutContent language={language} />
    </div>
  );
}

interface AboutModalProps {
  open: boolean;
  language: AppLanguage;
  onClose: () => void;
}

export function AboutModal({ open, language, onClose }: AboutModalProps) {
  const isCkb = language === 'ckb';

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#140B06]/72 p-2.5 backdrop-blur-[3px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-[22px] border border-[#B0843B]/45 bg-[#F6F1E9] shadow-2xl sm:rounded-[26px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E6DCCD] bg-[#FAF6F0] px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 id="about-modal-title" className="truncate text-[16.5px] font-bold text-[#24160F] sm:text-[18px]">
            {isCkb ? 'دەربارەی ئێمە — KRD GROUP' : 'About Us — KRD GROUP'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isCkb ? 'داخستن' : 'Close'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2D6C5] bg-white text-[#4A372B] hover:bg-[#F3ECE1] hover:text-[#24160F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 sm:p-6">
          <AboutContent language={language} compact />
        </div>
      </div>
    </div>,
    document.body
  );
}
