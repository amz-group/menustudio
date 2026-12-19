import { useEffect } from 'react';
import {
  BarChart3,
  Crown,
  FolderKanban,
  Home,
  Info,
  Palette,
  QrCode,
  ScrollText,
  Settings,
  ShoppingBag,
  UserCircle2,
  X,
} from 'lucide-react';
import type { AppLanguage, AppView, PlanId } from '../types';
import { getDict } from '../utils/i18n';
import { getPlanLimits, getUsagePercent } from '../utils/plans';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  language: AppLanguage;
  planId: PlanId;
  menuCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onNavigate,
  language,
  planId,
  menuCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const dict = getDict(language);
  const limits = getPlanLimits(planId);
  const usagePct = getUsagePercent(menuCount, limits.maxMenus);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const navItems: Array<{ id: AppView; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: dict.nav.dashboard, icon: Home },
    { id: 'menus', label: dict.nav.menus, icon: ScrollText },
    { id: 'categories', label: dict.nav.categories, icon: FolderKanban },
    { id: 'products', label: dict.nav.products, icon: ShoppingBag },
    { id: 'design', label: dict.nav.design, icon: Palette },
    { id: 'qr', label: dict.nav.qr, icon: QrCode },
    { id: 'analytics', label: dict.nav.analytics, icon: BarChart3 },
    { id: 'profile', label: dict.nav.profile, icon: UserCircle2 },
    { id: 'settings', label: dict.nav.settings, icon: Settings },
    { id: 'about', label: dict.nav.about, icon: Info },
  ];

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const planLabel =
    planId === 'business'
      ? dict.plans.business
      : planId === 'pro'
      ? dict.plans.pro
      : dict.plans.free;

  const sidebarContent = (
    <aside
      className="flex h-full w-[260px] max-w-[85vw] shrink-0 flex-col bg-[#21130C] px-4 py-5 text-[#EFE3D0]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20% 0%, rgba(176,132,59,0.14) 0%, rgba(33,19,12,0) 48%), linear-gradient(180deg, #25150D 0%, #190E08 100%)',
      }}
    >
      <div className="mb-5 flex shrink-0 items-center justify-between gap-2 px-1">
        <BrandMark size="sm" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={dict.common.close}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#C8B293] hover:bg-white/10 lg:hidden"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <nav className="no-scrollbar flex-1 space-y-1 overflow-y-auto pe-0.5" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeView === item.id || (activeView === 'editor' && item.id === 'menus');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'sidebar-active text-[#FFF9EE]'
                  : 'text-[#CFC0AA] hover:bg-white/6 hover:text-[#FAF3E6]'
              }`}
            >
              <Icon
                className="h-[17px] w-[17px] shrink-0"
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Plan Status Card */}
      <div className="mt-4 shrink-0 rounded-2xl border border-[#B0843B]/28 bg-[#2A1910]/85 p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B0843B]/20 text-[#DFB86B]">
            <Crown className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-semibold text-[#FAF0DD]">
              {planLabel}
            </div>
            <div className="text-[11px] text-[#C2AE93] tabular-nums">
              {menuCount} / {limits.maxMenus} {dict.kpis.activeMenus}
            </div>
          </div>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${usagePct}%`,
              background:
                usagePct >= 100
                  ? 'linear-gradient(90deg, #D98B3A, #C95B34)'
                  : 'linear-gradient(90deg, #C89E52, #E6C782)',
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className="mt-3 w-full rounded-xl border border-[#B0843B]/45 bg-transparent py-2 text-[12px] font-medium text-[#F4E6CC] transition-colors hover:bg-[#B0843B]/18"
        >
          {dict.plans.managePlan}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop rail */}
      <div className="hidden lg:flex lg:h-dvh lg:sticky lg:top-0">{sidebarContent}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-dvh">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
