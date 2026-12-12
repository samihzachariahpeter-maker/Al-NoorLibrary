import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { StudentSession } from '../types';
import type { Translations } from '../utils/i18n';

interface DeleteActiveStudentModalProps {
  t: Translations;
  session: StudentSession;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function DeleteActiveStudentModal({
  t,
  session,
  onConfirm,
  onClose,
}: DeleteActiveStudentModalProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-active-student-title"
      className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/50 text-[#DC2626] dark:text-red-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2
              id="delete-active-student-title"
              className="text-lg font-bold text-[#0F172A] dark:text-white truncate"
            >
              {t.inside.deleteDialogTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.checkout.cancelButton}
            className="min-h-[36px] min-w-[36px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {t.inside.deleteDialogMessage(session.studentName)}
        </p>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] font-semibold text-sm transition-all cursor-pointer"
          >
            {t.checkout.cancelButton}
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-[0.98] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.inside.deleteConfirmButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
