import React, { useState } from 'react';
import { Banknote, Building2, Check, Landmark, X } from 'lucide-react';
import type { Language, LibrarySettings, PaymentMethod, StudentSession } from '../types';
import type { Translations } from '../utils/i18n';
import {
  BLUEPRINT_LIMITS,
  calculateFee,
  formatDuration,
} from '../utils/libraryLogic';

interface CheckoutModalProps {
  t: Translations;
  lang: Language;
  settings: LibrarySettings;
  session: StudentSession;
  mode: 'checkout' | 'edit';
  now: number;
  onConfirm: (payment: {
    amountPaid: number;
    paymentMethod: Exclude<PaymentMethod, 'none'>;
    bankakRef: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function CheckoutModal({
  t,
  lang,
  settings,
  session,
  mode,
  now,
  onConfirm,
  onClose,
}: CheckoutModalProps) {
  const endRefTime = mode === 'edit' && session.checkOutTime > 0 ? session.checkOutTime : now;
  const elapsedMs = Math.max(0, endRefTime - session.checkInTime);
  const initialAmount =
    mode === 'edit' ? session.amountPaid : calculateFee(session.checkInTime, now, settings);

  const [amountInput, setAmountInput] = useState(String(initialAmount));
  const [paymentMethod, setPaymentMethod] = useState<Exclude<PaymentMethod, 'none'>>(
    mode === 'edit' && (session.paymentMethod === 'bankak' || session.paymentMethod === 'bban')
      ? session.paymentMethod
      : 'cash',
  );
  const [bankakRef, setBankakRef] = useState(mode === 'edit' ? session.bankakRef : '');
  const [submitting, setSubmitting] = useState(false);

  const parsedAmount = Math.max(0, Number(amountInput) || 0);
  const displayCurrency = settings.currency === 'SDG' && lang === 'ar' ? 'ج.س' : settings.currency;
  const isTransferMethod = paymentMethod === 'bankak' || paymentMethod === 'bban';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onConfirm({
        amountPaid: parsedAmount,
        paymentMethod,
        bankakRef: isTransferMethod ? bankakRef.trim() : '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#1E293B] border-t sm:border border-[#E2E8F0] dark:border-slate-700 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-600 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 id="checkout-modal-title" className="text-lg font-bold text-[#0F172A] dark:text-white">
            {mode === 'edit' ? t.checkout.editTitle : t.checkout.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.checkout.cancelButton}
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Student Summary Strip */}
        <div className="pb-4 mb-5 border-b border-[#E2E8F0] dark:border-slate-700/80 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.checkout.studentLabel}
            </div>
            <div className="text-base font-bold text-[#0F172A] dark:text-white truncate">
              {session.studentName}
            </div>
            <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0F172A] text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-full">
              {session.university}
            </div>
          </div>

          <div className="text-end shrink-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.checkout.timeSpentLabel}
            </div>
            <div className="tabular-nums text-base font-bold text-[#0F172A] dark:text-white">
              {formatDuration(elapsedMs, lang)}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Editable Amount Due */}
          <div>
            <label
              htmlFor="checkout-amount"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.checkout.amountDueLabel} ({displayCurrency})
            </label>
            <input
              id="checkout-amount"
              type="number"
              min={0}
              max={BLUEPRINT_LIMITS.MAX_AMOUNT}
              step="any"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full min-h-[54px] px-4 py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num tabular-nums text-xl font-bold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {t.checkout.amountHint}
            </p>
          </div>

          {/* 3 Color-Coded Payment Method Buttons: Cash (#059669), Bankak (#DC2626), BBAN (#4F46E5) */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              {t.checkout.paymentMethodLabel}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {/* Cash — Emerald Green #059669 */}
              <button
                type="button"
                aria-pressed={paymentMethod === 'cash'}
                onClick={() => setPaymentMethod('cash')}
                className={`min-h-[68px] px-2.5 py-3 rounded-2xl border-2 font-bold text-sm sm:text-base flex flex-col items-center justify-center gap-1.5 transition-transform duration-100 active:scale-[0.97] cursor-pointer ${
                  paymentMethod === 'cash'
                    ? 'border-[#059669] bg-[#059669] text-white shadow-md shadow-emerald-600/20'
                    : 'border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 hover:border-[#059669] hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                }`}
              >
                <Banknote
                  className={`w-5 h-5 shrink-0 ${paymentMethod === 'cash' ? 'text-white' : 'text-[#059669] dark:text-emerald-400'}`}
                  aria-hidden="true"
                />
                <span>{t.checkout.cash}</span>
              </button>

              {/* Bankak — Deep Crimson Red #DC2626 */}
              <button
                type="button"
                aria-pressed={paymentMethod === 'bankak'}
                onClick={() => setPaymentMethod('bankak')}
                className={`min-h-[68px] px-2.5 py-3 rounded-2xl border-2 font-bold text-sm sm:text-base flex flex-col items-center justify-center gap-1.5 transition-transform duration-100 active:scale-[0.97] cursor-pointer ${
                  paymentMethod === 'bankak'
                    ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-md shadow-red-600/20'
                    : 'border-red-200/80 dark:border-red-900/60 bg-red-50/40 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 hover:border-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30'
                }`}
              >
                <Building2
                  className={`w-5 h-5 shrink-0 ${paymentMethod === 'bankak' ? 'text-white' : 'text-[#DC2626] dark:text-red-400'}`}
                  aria-hidden="true"
                />
                <span>{t.checkout.bankak}</span>
              </button>

              {/* BBAN — Royal Indigo/Blue #4F46E5 */}
              <button
                type="button"
                aria-pressed={paymentMethod === 'bban'}
                onClick={() => setPaymentMethod('bban')}
                className={`min-h-[68px] px-2.5 py-3 rounded-2xl border-2 font-bold text-sm sm:text-base flex flex-col items-center justify-center gap-1.5 transition-transform duration-100 active:scale-[0.97] cursor-pointer ${
                  paymentMethod === 'bban'
                    ? 'border-[#4F46E5] bg-[#4F46E5] text-white shadow-md shadow-indigo-600/20'
                    : 'border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 hover:border-[#4F46E5] hover:bg-indigo-50 dark:hover:bg-indigo-950/30'
                }`}
              >
                <Landmark
                  className={`w-5 h-5 shrink-0 ${paymentMethod === 'bban' ? 'text-white' : 'text-[#4F46E5] dark:text-indigo-400'}`}
                  aria-hidden="true"
                />
                <span>{t.checkout.bban}</span>
              </button>
            </div>
          </div>

          {/* Conditional Transfer Reference for Bankak or BBAN */}
          {isTransferMethod && (
            <div>
              <label
                htmlFor="checkout-bankak-ref"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.checkout.bankakRefLabel}
              </label>
              <input
                id="checkout-bankak-ref"
                type="text"
                dir="ltr"
                value={bankakRef}
                maxLength={BLUEPRINT_LIMITS.BANKAK_REF_MAX}
                onChange={(e) => setBankakRef(e.target.value)}
                placeholder={t.checkout.bankakRefPlaceholder}
                autoFocus
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border font-mono-num text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                  paymentMethod === 'bankak'
                    ? 'bg-red-50/50 dark:bg-red-950/25 border-red-300 dark:border-red-800/80 focus:ring-[#DC2626]'
                    : 'bg-indigo-50/50 dark:bg-indigo-950/25 border-indigo-300 dark:border-indigo-800/80 focus:ring-[#4F46E5]'
                }`}
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {t.checkout.bankakRefHint}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-1 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[50px] px-5 py-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] font-semibold text-sm transition-all cursor-pointer"
            >
              {t.checkout.cancelButton}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex-1 min-h-[50px] px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.98] dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer"
            >
              <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{mode === 'edit' ? t.checkout.saveChangesButton : t.checkout.confirmButton}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
