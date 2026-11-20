import { Gift, Home, ShoppingBag, Trophy } from 'lucide-react';
import type { LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';

export type BottomNavTabId = 'home' | 'missions' | 'store' | 'ranking';

interface BottomNavBarProps {
  uiLang: LanguageCode;
  activeTab: BottomNavTabId;
  claimableMissionsCount: number;
  canAffordStoreItem: boolean;
  onSelectTab: (tab: BottomNavTabId) => void;
}

export function BottomNavBar({
  uiLang,
  activeTab,
  claimableMissionsCount,
  canAffordStoreItem,
  onSelectTab,
}: BottomNavBarProps) {
  const nav = APP_STRINGS[uiLang].bottomNav;

  const items: {
    id: BottomNavTabId;
    label: string;
    icon: typeof Home;
    badgeType?: 'missions' | 'store';
  }[] = [
    { id: 'home', label: nav.home, icon: Home },
    { id: 'missions', label: nav.missions, icon: Gift, badgeType: 'missions' },
    { id: 'store', label: nav.store, icon: ShoppingBag, badgeType: 'store' },
    { id: 'ranking', label: nav.ranking, icon: Trophy },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="relative z-30 shrink-0 border-t border-white/10 bg-[#0d1320]/96 px-2 py-1.5 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4 items-center gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showMissionsAlert =
            item.badgeType === 'missions' && claimableMissionsCount > 0;
          const showStoreReady =
            item.badgeType === 'store' && canAffordStoreItem;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 transition-all active:scale-[0.97] cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-b from-amber-500/20 to-amber-500/8 text-amber-300 shadow-[inset_0_1px_0_rgba(251,191,36,0.28)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`}
            >
              <div className="relative flex h-6 w-6 items-center justify-center">
                <Icon
                  className={`h-5 w-5 transition-transform duration-150 ${
                    isActive ? 'scale-105 text-amber-400' : ''
                  }`}
                />
                {showMissionsAlert && (
                  <span
                    aria-label={`${claimableMissionsCount}`}
                    className="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#0d1320]"
                  />
                )}
                {showStoreReady && !showMissionsAlert && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0d1320]"
                  />
                )}
              </div>

              <span className="max-w-full truncate text-[11px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
