import { useMemo, useState } from 'react';
import {
  Archive,
  Banknote,
  Building2,
  Calendar,
  Copy,
  Download,
  Landmark,
  Pencil,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import type {
  DailyArchive,
  Language,
  LibrarySettings,
  PaymentFilter,
  StudentSession,
} from '../types';
import type { Translations } from '../utils/i18n';
import {
  calculateCashboxSummary,
  formatDayKeyDisplay,
  formatDisplayDate,
  formatDuration,
  formatMoney,
  formatTimeClock,
  generateCsvContent,
  generateWhatsAppReport,
  getCsvFilename,
  getTodayDayKey,
} from '../utils/libraryLogic';

interface CashboxTabProps {
  t: Translations;
  lang: Language;
  settings: LibrarySettings;
  completedSessions: StudentSession[];
  activeCount: number;
  archives: DailyArchive[];
  now: number;
  onEditSession: (session: StudentSession) => void;
  onUndoSession: (session: StudentSession) => void;
  onRequestCloseDay: (onAuthorized: () => void) => void;
  onCloseDayConfirmed: () => Promise<void>;
  onToast: (message: string) => void;
}

export function CashboxTab({
  t,
  lang,
  settings,
  completedSessions,
  activeCount,
  archives,
  now,
  onEditSession,
  onUndoSession,
  onRequestCloseDay,
  onCloseDayConfirmed,
  onToast,
}: CashboxTabProps) {
  const [filter, setFilter] = useState<PaymentFilter>('all');
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [closing, setClosing] = useState(false);

  const liveDate = useMemo(() => new Date(now), [now]);
  const liveDisplayDate = useMemo(() => formatDisplayDate(liveDate, lang), [liveDate, lang]);
  const liveDayKey = useMemo(() => getTodayDayKey(liveDate), [liveDate]);

  const summary = useMemo(
    () => calculateCashboxSummary(completedSessions),
    [completedSessions],
  );

  const filteredLog = useMemo(() => {
    const sorted = [...completedSessions].sort((a, b) => b.checkOutTime - a.checkOutTime);
    if (filter === 'all') return sorted;
    return sorted.filter((s) => s.paymentMethod === filter);
  }, [completedSessions, filter]);

  const handleCopyWhatsApp = async () => {
    const text = generateWhatsAppReport(completedSessions, activeCount, settings, lang, new Date());
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    onToast(t.cashbox.whatsappCopied);
  };

  const handleExportCsv = () => {
    const csv = generateCsvContent(completedSessions, settings, lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getCsvFilename(new Date());
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast(t.cashbox.csvExported);
  };

  const handleOpenCloseDay = () => {
    onRequestCloseDay(() => setShowCloseConfirm(true));
  };

  const handleConfirmCloseDay = async () => {
    setClosing(true);
    try {
      await onCloseDayConfirmed();
      setShowCloseConfirm(false);
      onToast(t.cashbox.closeDayDone);
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white tracking-tight">
            {t.cashbox.title}
          </h1>
          <div
            data-testid="cashbox-live-date"
            className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums"
          >
            <Calendar className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
            <span>{liveDisplayDate}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="col-span-2 sm:col-span-1 min-h-[42px] sm:min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.98] dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-xs cursor-pointer transition-all duration-150"
          >
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.cashbox.copyWhatsapp}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[42px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#1E293B] hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] text-[#0F172A] dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shadow-xs cursor-pointer transition-all duration-150"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.cashbox.exportCsv}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCloseDay}
            className="min-h-[42px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100/80 dark:hover:bg-red-950/60 active:scale-[0.98] text-[#DC2626] dark:text-red-400 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer transition-all duration-150"
          >
            <Archive className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.cashbox.closeDay}</span>
          </button>
        </div>
      </div>

      {/* 5-Card End-of-Day Summary Strip (balanced 2-col on phone with full-width Grand Total hero, 5-col on desktop) */}
      <div
        data-testid="cashbox-summary-grid"
        className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"
      >
        {/* Grand Total Hero Card */}
        <div className="col-span-2 lg:col-span-1 order-first lg:order-4 bg-[#0F172A] dark:bg-gradient-to-br dark:from-[#1E293B] dark:to-[#0F172A] border border-[#0F172A] dark:border-[#F59E0B]/45 rounded-2xl p-4 sm:p-5 text-white shadow-md shadow-slate-900/10 dark:shadow-black/30">
          <div className="text-xs font-semibold text-[#F59E0B] truncate">{t.cashbox.grandTotal}</div>
          <div
            data-testid="summary-grand-total"
            className="mt-1.5 sm:mt-2 tabular-nums text-xl sm:text-2xl font-bold text-white truncate"
          >
            {formatMoney(summary.grandTotal, settings.currency, lang)}
          </div>
          <div className="mt-0.5 sm:mt-1 text-xs text-slate-300">
            <span dir="ltr" className="font-mono-num">
              {liveDayKey}
            </span>
          </div>
        </div>

        {/* Cash — Emerald Green #059669 */}
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#059669] dark:text-emerald-400">
            <span className="truncate">{t.cashbox.totalCash}</span>
            <Banknote className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <div
            data-testid="summary-total-cash"
            className="mt-1.5 sm:mt-2 tabular-nums text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white truncate"
          >
            {formatMoney(summary.totalCash, settings.currency, lang)}
          </div>
          <div className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {summary.cashCount} {t.cashbox.studentsUnit}
          </div>
        </div>

        {/* Bankak — Deep Crimson Red #DC2626 */}
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#DC2626] dark:text-red-400">
            <span className="truncate">{t.cashbox.totalBankak}</span>
            <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <div
            data-testid="summary-total-bankak"
            className="mt-1.5 sm:mt-2 tabular-nums text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white truncate"
          >
            {formatMoney(summary.totalBankak, settings.currency, lang)}
          </div>
          <div className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {summary.bankakCount} {t.cashbox.studentsUnit}
          </div>
        </div>

        {/* BBAN — Royal Indigo #4F46E5 */}
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4F46E5] dark:text-indigo-400">
            <span className="truncate">{t.cashbox.totalBban}</span>
            <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <div
            data-testid="summary-total-bban"
            className="mt-1.5 sm:mt-2 tabular-nums text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white truncate"
          >
            {formatMoney(summary.totalBban, settings.currency, lang)}
          </div>
          <div className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {summary.bbanCount} {t.cashbox.studentsUnit}
          </div>
        </div>

        {/* Students Served */}
        <div className="lg:order-5 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-4 sm:p-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="truncate">{t.cashbox.totalStudents}</span>
            <Users className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
          </div>
          <div
            data-testid="summary-total-students"
            className="mt-1.5 sm:mt-2 tabular-nums text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white"
          >
            {summary.totalStudents}
          </div>
          <div className="mt-0.5 sm:mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t.cashbox.studentsUnit}
          </div>
        </div>
      </div>

      {/* Completed Log Section */}
      <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl overflow-hidden shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
        <div className="p-4 sm:px-6 border-b border-[#E2E8F0] dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
            {t.cashbox.completedLogTitle}
          </h2>

          {/* Color-Coded Interactive Filter Segmented Control */}
          <div
            role="group"
            aria-label="Filter by payment method"
            className="inline-flex items-center p-1 rounded-full bg-slate-100 dark:bg-[#0F172A] border border-slate-200/70 dark:border-slate-700/70 self-start sm:self-auto max-w-full overflow-x-auto"
          >
            {(
              [
                { id: 'all', label: t.cashbox.filterAll },
                { id: 'cash', label: t.cashbox.filterCash },
                { id: 'bankak', label: t.cashbox.filterBankak },
                { id: 'bban', label: t.cashbox.filterBban },
              ] as const
            ).map((opt) => {
              const active = filter === opt.id;
              const activeClasses =
                opt.id === 'cash'
                  ? 'bg-[#059669] text-white shadow-xs'
                  : opt.id === 'bankak'
                    ? 'bg-[#DC2626] text-white shadow-xs'
                    : opt.id === 'bban'
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] shadow-xs';
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    active
                      ? activeClasses
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredLog.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {t.cashbox.emptyLogTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.cashbox.emptyLogDesc}
            </p>
          </div>
        ) : (
          <div data-testid="completed-log-list" className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {filteredLog.map((session) => {
              const durationStr = formatDuration(
                Math.max(0, session.checkOutTime - session.checkInTime),
                lang,
              );
              const isBankak = session.paymentMethod === 'bankak';
              const isBban = session.paymentMethod === 'bban';
              const isTransfer = isBankak || isBban;

              const paymentLabel = isBankak
                ? t.checkout.bankak
                : isBban
                  ? t.checkout.bban
                  : t.checkout.cash;

              const badgeClasses = isBankak
                ? 'bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-800/70'
                : isBban
                  ? 'bg-indigo-50 text-[#4F46E5] border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-400 dark:border-indigo-800/70'
                  : 'bg-emerald-50 text-[#059669] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/70';

              return (
                <div
                  key={session.id}
                  className="p-4 sm:px-6 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm sm:text-base text-[#0F172A] dark:text-white truncate">
                      {session.studentName}
                    </div>
                    <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 font-medium">
                        {session.university}
                      </span>
                      <span className="tabular-nums">{durationStr}</span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {formatTimeClock(session.checkOutTime, lang)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-5 shrink-0">
                    <div className="text-start sm:text-end">
                      <div className="tabular-nums text-sm sm:text-base font-bold text-[#0F172A] dark:text-white">
                        {formatMoney(session.amountPaid, settings.currency, lang)}
                      </div>
                      <div className="text-xs flex items-center sm:justify-end flex-wrap gap-1.5 mt-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold ${badgeClasses}`}
                        >
                          {paymentLabel}
                        </span>
                        {isTransfer && session.bankakRef && (
                          <span className="text-slate-600 dark:text-slate-300 text-[11px]">
                            {t.cashbox.refPrefix}:{' '}
                            <span dir="ltr" className="font-mono-num font-semibold">
                              {session.bankakRef}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditSession(session)}
                        aria-label={`${t.cashbox.editButton} — ${session.studentName}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.cashbox.editButton}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onUndoSession(session)}
                        aria-label={`${t.cashbox.undoButton} — ${session.studentName}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.cashbox.undoButton}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Past Closed-Day Archives */}
      {archives.length > 0 && (
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-3">
            {t.cashbox.pastArchives}
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {archives.slice(0, 5).map((arch) => (
              <div
                key={arch.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                  {formatDayKeyDisplay(arch.dayKey, lang)}
                </div>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <span className="text-[#059669] dark:text-emerald-400 font-medium">
                    {t.checkout.cash}: {formatMoney(arch.totalCash, arch.currency, lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#DC2626] dark:text-red-400 font-medium">
                    {t.checkout.bankak}: {formatMoney(arch.totalBankak, arch.currency, lang)}
                  </span>
                  {(arch.totalBban ?? 0) > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4F46E5] dark:text-indigo-400 font-medium">
                        {t.checkout.bban}: {formatMoney(arch.totalBban ?? 0, arch.currency, lang)}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#0F172A] dark:text-white">
                    {formatMoney(arch.grandTotal, arch.currency, lang)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Close Day Confirmation Dialog */}
      {showCloseConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="close-day-title"
          className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 id="close-day-title" className="text-lg font-bold text-[#0F172A] dark:text-white">
                {t.cashbox.closeDayTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowCloseConfirm(false)}
                aria-label={t.checkout.cancelButton}
                className="min-h-[36px] min-w-[36px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.cashbox.closeDayDesc(activeCount)}
            </p>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">{t.cashbox.grandTotal}</span>
              <span className="tabular-nums font-bold text-[#0F172A] dark:text-white">
                {formatMoney(summary.grandTotal, settings.currency, lang)}
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowCloseConfirm(false)}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm cursor-pointer"
              >
                {t.checkout.cancelButton}
              </button>
              <button
                type="button"
                disabled={closing}
                onClick={handleConfirmCloseDay}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] text-white font-bold text-sm cursor-pointer transition-all"
              >
                {t.cashbox.closeDayConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
