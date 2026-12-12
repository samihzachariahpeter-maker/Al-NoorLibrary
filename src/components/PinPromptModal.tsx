import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import type { Translations } from '../utils/i18n';
import { verifyPin } from '../utils/libraryLogic';

interface PinPromptModalProps {
  t: Translations;
  pinHash: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function PinPromptModal({ t, pinHash, onSuccess, onClose }: PinPromptModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyPin(pin, pinHash)) {
      onSuccess();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-prompt-title"
      className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xs bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
            <h2 id="pin-prompt-title" className="text-base font-bold text-[#0F172A] dark:text-white">
              {t.pinModal.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.pinModal.cancel}
            className="min-h-[36px] min-w-[36px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t.pinModal.desc}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            aria-label={t.pinModal.title}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
              setError(false);
            }}
            placeholder={t.pinModal.placeholder}
            className="w-full min-h-[52px] px-4 py-3 text-center rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num text-2xl tracking-[0.5em] text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
          />

          {error && (
            <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-red-400 text-center">
              {t.pinModal.wrongPin}
            </p>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer"
            >
              {t.pinModal.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] text-sm font-bold transition-all cursor-pointer"
            >
              {t.pinModal.confirm}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
