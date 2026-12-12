import { useMemo, useState } from 'react';
import { Clock, LogOut, Pencil, Phone, Search, Trash2, UserPlus, X } from 'lucide-react';
import type { Language, LibrarySettings, StudentSession } from '../types';
import type { Translations } from '../utils/i18n';
import {
  calculateFee,
  formatDuration,
  formatMoney,
  formatTimeClock,
} from '../utils/libraryLogic';

interface CurrentlyInsideTabProps {
  t: Translations;
  lang: Language;
  settings: LibrarySettings;
  activeSessions: StudentSession[];
  hasSampleData: boolean;
  now: number;
  onStartCheckout: (session: StudentSession) => void;
  onStartEditActive: (session: StudentSession) => void;
  onStartDeleteActive: (session: StudentSession) => void;
  onGoToCheckIn: () => void;
  onClearSampleData: () => void;
}

export function CurrentlyInsideTab({
  t,
  lang,
  settings,
  activeSessions,
  hasSampleData,
  now,
  onStartCheckout,
  onStartEditActive,
  onStartDeleteActive,
  onGoToCheckIn,
  onClearSampleData,
}: CurrentlyInsideTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeSessions;
    return activeSessions.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.university.toLowerCase().includes(q) ||
        s.seatNumber.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q),
    );
  }, [activeSessions, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Sample Data Banner (one-tap clear) */}
      {hasSampleData && (
        <div className="bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-amber-950 dark:text-amber-200 font-medium">
            {t.inside.clearSampleBanner}
          </p>
          <button
            type="button"
            onClick={onClearSampleData}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#1E293B] border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/60 active:scale-95 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.inside.clearSampleButton}</span>
          </button>
        </div>
      )}

      {/* Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0F172A] dark:text-white tracking-tight">
          {t.inside.title}{' '}
          <span className="tabular-nums text-base font-semibold text-slate-500 dark:text-slate-400">
            ({activeSessions.length})
          </span>
        </h1>

        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={t.inside.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.inside.searchPlaceholder}
            className="w-full min-h-[44px] ps-10 pe-9 py-2 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 -translate-y-1/2 end-2 w-7 h-7 rounded-lg text-slate-400 hover:text-[#0F172A] dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Active Student List */}
      {activeSessions.length === 0 ? (
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-10 text-center space-y-3 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
            {t.inside.emptyTitle}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {t.inside.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onGoToCheckIn}
            className="mt-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{t.inside.goToCheckIn}</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm shadow-slate-900/[0.04]">
          {t.inside.noMatches}
        </div>
      ) : (
        <div
          data-testid="active-students-list"
          className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl divide-y divide-slate-100 dark:divide-slate-700/60 overflow-hidden shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20"
        >
          {filtered.map((session) => {
            const elapsedMs = Math.max(0, now - session.checkInTime);
            const fee = calculateFee(session.checkInTime, now, settings);
            return (
              <div
                key={session.id}
                className="p-4 sm:px-6 sm:py-4.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                {/* Left: Bold Name, Muted University Badge & Metadata */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-bold text-[#0F172A] dark:text-white truncate">
                      {session.studentName}
                    </h2>
                    {session.isSample && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-[#D97706] dark:text-[#F59E0B] border border-amber-200/70 dark:border-amber-800/50">
                        {t.inside.sampleTag}
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 text-xs font-medium">
                      {session.university}
                    </span>
                    {session.seatNumber && (
                      <span className="tabular-nums text-xs text-slate-600 dark:text-slate-300">
                        {t.inside.seatPrefix}{' '}
                        <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A] dark:text-white">
                          {session.seatNumber}
                        </span>
                      </span>
                    )}
                    {session.phone && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span dir="ltr" className="inline-flex items-center gap-1 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>{session.phone}</span>
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="tabular-nums text-xs">
                      {t.inside.checkedInAt} {formatTimeClock(session.checkInTime, lang)}
                    </span>
                  </div>
                </div>

                {/* Right: Live Duration, Fee, Edit, Delete, Checkout CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 sm:gap-5 shrink-0">
                  <div className="flex items-center gap-5 min-w-0">
                    <div className="shrink-0">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        <span>{t.inside.elapsed}</span>
                      </div>
                      <div className="tabular-nums text-sm sm:text-base font-bold text-[#0F172A] dark:text-slate-100">
                        {formatDuration(elapsedMs, lang)}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.inside.estimatedFee}
                      </div>
                      <div className="tabular-nums text-sm sm:text-base font-bold text-[#D97706] dark:text-[#F59E0B]">
                        {formatMoney(fee, settings.currency, lang)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartEditActive(session)}
                      aria-label={t.inside.editButtonAria(session.studentName)}
                      title={t.inside.editButtonAria(session.studentName)}
                      className="min-h-[42px] min-w-[42px] px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 hover:border-[#D97706]/60 hover:text-[#D97706] dark:hover:text-[#F59E0B] active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onStartDeleteActive(session)}
                      aria-label={t.inside.deleteButtonAria(session.studentName)}
                      title={t.inside.deleteButtonAria(session.studentName)}
                      className="min-h-[42px] min-w-[42px] px-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 hover:border-red-300 dark:hover:border-red-800 hover:bg-red-50/70 dark:hover:bg-red-950/40 hover:text-[#DC2626] dark:hover:text-red-400 active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onStartCheckout(session)}
                      aria-label={`${t.inside.checkoutButton} — ${session.studentName}`}
                      className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[46px] px-3.5 sm:px-4.5 py-2 sm:py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.98] dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 shadow-xs transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                    >
                      <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                      <span>{t.inside.checkoutButton}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

