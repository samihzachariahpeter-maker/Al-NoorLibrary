import { AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import type { CapacityStatus } from '../types';
import type { Translations } from '../utils/i18n';

interface LiveStatusBarProps {
  t: Translations;
  capacity: CapacityStatus;
  checkedOutToday: number;
  onGoToInside: () => void;
  onGoToCashbox: () => void;
}

export function LiveStatusBar({
  t,
  capacity,
  checkedOutToday,
  onGoToInside,
  onGoToCashbox,
}: LiveStatusBarProps) {
  const barColorClass =
    capacity.level === 'full'
      ? 'bg-[#DC2626] dark:bg-red-500'
      : capacity.level === 'busy'
        ? 'bg-[#D97706] dark:bg-[#F59E0B]'
        : 'bg-[#059669] dark:bg-emerald-500';

  const statusTextClass =
    capacity.level === 'full'
      ? 'text-[#DC2626] dark:text-red-400'
      : capacity.level === 'busy'
        ? 'text-[#D97706] dark:text-[#F59E0B]'
        : 'text-[#059669] dark:text-emerald-400';

  const statusLabel =
    capacity.level === 'full'
      ? t.statusBar.full
      : capacity.level === 'busy'
        ? t.statusBar.fillingFast
        : t.statusBar.available;

  return (
    <section
      aria-label={t.statusBar.seatOccupancy}
      data-testid="live-status-bar"
      className="bg-white/95 dark:bg-[#1E293B]/95 border-b border-[#E2E8F0] dark:border-slate-700/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 sm:py-3 flex flex-col md:flex-row md:items-center gap-2 md:gap-8">
        {/* Live Seat Counter & Progress Bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2 mb-1 sm:mb-1.5">
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                {t.statusBar.seatOccupancy}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${statusTextClass}`}>
                {capacity.level === 'full' ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{statusLabel}</span>
              </span>
            </div>

            <div className="flex items-baseline gap-2 shrink-0">
              <span
                dir="ltr"
                data-testid="seat-counter-value"
                className="tabular-nums text-sm sm:text-base font-bold text-[#0F172A] dark:text-white"
              >
                {capacity.occupied} / {capacity.maxSeats}
              </span>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ({t.statusBar.seatsLeft(capacity.availableSeats)})
              </span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={capacity.occupied}
            aria-valuemin={0}
            aria-valuemax={capacity.maxSeats}
            aria-label={t.statusBar.seatOccupancy}
            className="w-full h-2 sm:h-2.5 rounded-full bg-slate-200/80 dark:bg-[#0B1120] overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${barColorClass}`}
              style={{ width: `${Math.min(100, capacity.percent)}%` }}
            />
          </div>
        </div>

        {/* Quick Counters: Currently Inside & Total Checked Out Today */}
        <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-6 shrink-0">
          <button
            type="button"
            onClick={onGoToInside}
            className="flex items-center gap-1.5 sm:gap-2.5 text-start hover:opacity-80 active:scale-[0.98] transition-all cursor-pointer min-h-[28px] sm:min-h-[40px]"
          >
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D97706] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
            <div className="flex items-baseline gap-1.5 md:block">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {t.statusBar.currentlyInside}
              </div>
              <div
                data-testid="currently-inside-count"
                className="tabular-nums text-sm sm:text-base font-bold text-[#0F172A] dark:text-white leading-tight"
              >
                {capacity.occupied}
              </div>
            </div>
          </button>

          <div aria-hidden="true" className="w-px h-4 sm:h-8 bg-[#E2E8F0] dark:bg-slate-700/80 shrink-0" />

          <button
            type="button"
            onClick={onGoToCashbox}
            className="flex items-center gap-1.5 sm:gap-2.5 text-start hover:opacity-80 active:scale-[0.98] transition-all cursor-pointer min-h-[28px] sm:min-h-[40px]"
          >
            <div className="flex items-baseline gap-1.5 md:block">
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {t.statusBar.checkedOutToday}
              </div>
              <div
                data-testid="checked-out-count"
                className="tabular-nums text-sm sm:text-base font-bold text-[#0F172A] dark:text-white leading-tight"
              >
                {checkedOutToday}
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
