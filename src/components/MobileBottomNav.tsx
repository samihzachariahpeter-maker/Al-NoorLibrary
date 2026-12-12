import { ReceiptText, Settings, UserPlus, Users } from 'lucide-react';
import type { AppTab } from '../types';
import type { Translations } from '../utils/i18n';

interface MobileBottomNavProps {
  t: Translations;
  activeTab: AppTab;
  activeCount: number;
  onSelectTab: (tab: AppTab) => void;
}

export function MobileBottomNav({
  t,
  activeTab,
  activeCount,
  onSelectTab,
}: MobileBottomNavProps) {
  const items: { id: AppTab; label: string; Icon: typeof UserPlus; count?: number }[] = [
    { id: 'checkin', label: t.tabs.checkin, Icon: UserPlus },
    { id: 'inside', label: t.tabs.inside, Icon: Users, count: activeCount },
    { id: 'cashbox', label: t.tabs.cashbox, Icon: ReceiptText },
    { id: 'settings', label: t.tabs.settings, Icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 pb-safe bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-slate-700/70 shadow-[0_-4px_18px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)]"
    >
      <div className="grid grid-cols-4 h-full">
        {items.map(({ id, label, Icon, count }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(id)}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-0.5 transition-all duration-150 active:scale-95 cursor-pointer ${
                isActive
                  ? 'text-[#0F172A] dark:text-[#F59E0B] font-bold'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-[#0F172A] dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-0.5 rounded-b-full bg-[#D97706] dark:bg-[#F59E0B]"
                />
              )}
              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className={`w-4.5 h-4.5 ${isActive ? 'text-[#D97706] dark:text-[#F59E0B]' : ''}`}
                  aria-hidden="true"
                />
                {typeof count === 'number' && count > 0 && (
                  <span className="tabular-nums text-[10px] font-bold ms-1 text-[#D97706] dark:text-[#F59E0B]">
                    {count}
                  </span>
                )}
              </span>
              <span className="text-[10px] leading-tight tracking-tight truncate max-w-full">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
