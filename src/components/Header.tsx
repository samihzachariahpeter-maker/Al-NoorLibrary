import { BookOpen, Globe, Moon, Sun } from 'lucide-react';
import type { AppTab, Language, ThemeMode } from '../types';
import type { Translations } from '../utils/i18n';

interface HeaderProps {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  activeTab: AppTab;
  activeCount: number;
  onSelectTab: (tab: AppTab) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

export function Header({
  t,
  lang,
  theme,
  activeTab,
  activeCount,
  onSelectTab,
  onToggleLang,
  onToggleTheme,
}: HeaderProps) {
  const navItems: { id: AppTab; label: string; count?: number }[] = [
    { id: 'checkin', label: t.tabs.checkin },
    { id: 'inside', label: t.tabs.inside, count: activeCount },
    { id: 'cashbox', label: t.tabs.cashbox },
    { id: 'settings', label: t.tabs.settings },
  ];

  return (
    <header className="sticky top-0 z-30 h-12 sm:h-15 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-slate-700/70 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('checkin')}
          className="min-w-0 flex items-center gap-2 sm:gap-2.5 text-[#0F172A] dark:text-white font-bold text-sm sm:text-lg tracking-tight cursor-pointer active:scale-[0.98] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] rounded-xl"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#0F172A] dark:bg-[#F59E0B] text-[#F59E0B] dark:text-[#0F172A] flex items-center justify-center shrink-0 shadow-xs">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="truncate">{t.brandName}</span>
        </button>

        {/* Zone 2: Desktop pill-style navigation bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-[#0B1120]/80 border border-[#E2E8F0] dark:border-slate-700/70 shrink-0"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[34px] px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#D97706] ${
                  isActive
                    ? 'bg-[#0F172A] text-white dark:bg-[#F59E0B] dark:text-[#0F172A] shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/70'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`tabular-nums text-xs font-bold ${
                      isActive
                        ? 'text-[#F59E0B] dark:text-[#0F172A]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    ({item.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Prominent bilingual language toggle + Light/Dark switch */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'en' ? 'Switch language to Arabic' : 'Switch language to English'}
            className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.97] shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span>{t.langToggle}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.themeToggleLight : t.themeToggleDark}
            className="min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F59E0B] hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all duration-150 active:scale-[0.96] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
