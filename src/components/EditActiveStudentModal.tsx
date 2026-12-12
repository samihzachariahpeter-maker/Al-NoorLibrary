import React, { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import type { LibrarySettings, StudentSession } from '../types';
import type { Translations } from '../utils/i18n';
import { BLUEPRINT_LIMITS, validateCheckInInput } from '../utils/libraryLogic';

interface EditActiveStudentModalProps {
  t: Translations;
  settings: LibrarySettings;
  session: StudentSession;
  onSave: (updates: {
    studentName: string;
    university: string;
    phone: string;
  }) => Promise<void>;
  onClose: () => void;
}

export function EditActiveStudentModal({
  t,
  settings,
  session,
  onSave,
  onClose,
}: EditActiveStudentModalProps) {
  const matchedPreset = settings.universities.find(
    (uni) => uni.trim().toLowerCase() === session.university.trim().toLowerCase(),
  );

  const [studentName, setStudentName] = useState(session.studentName);
  const [selectedUni, setSelectedUni] = useState<string>(
    matchedPreset || settings.universities[0] || '',
  );
  const [isOtherUni, setIsOtherUni] = useState(!matchedPreset);
  const [otherUniText, setOtherUniText] = useState(!matchedPreset ? session.university : '');
  const [phone, setPhone] = useState(session.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const effectiveUniversity = isOtherUni ? otherUniText : selectedUni;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckInInput({
      studentName,
      university: effectiveUniversity,
      phone,
    });
    if (!validation.valid) {
      setError(
        validation.error === 'name_required'
          ? t.checkIn.nameRequired
          : t.checkIn.universityRequired,
      );
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave({
        studentName,
        university: effectiveUniversity,
        phone,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-active-student-title"
      className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#1E293B] border-t sm:border border-[#E2E8F0] dark:border-slate-700 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1 bg-slate-300 dark:bg-slate-600 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2
              id="edit-active-student-title"
              className="text-lg font-bold text-[#0F172A] dark:text-white truncate"
            >
              {t.inside.editModalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.checkout.cancelButton}
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Student Name */}
          <div>
            <label
              htmlFor="edit-student-name"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t.checkIn.studentNameLabel} <span className="text-[#DC2626] dark:text-red-400">*</span>
            </label>
            <input
              id="edit-student-name"
              type="text"
              autoFocus
              value={studentName}
              maxLength={BLUEPRINT_LIMITS.STUDENT_NAME_MAX}
              onChange={(e) => {
                setStudentName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.checkIn.studentNamePlaceholder}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm sm:text-base text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
            />
          </div>

          {/* University Quick-Tap Presets + Other */}
          <div>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              {t.checkIn.universityLabel} <span className="text-[#DC2626] dark:text-red-400">*</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              {settings.universities.map((uni) => {
                const active = !isOtherUni && selectedUni === uni;
                return (
                  <button
                    key={uni}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedUni(uni);
                      setIsOtherUni(false);
                      setError(null);
                    }}
                    className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold text-center border transition-all active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#D97706]/60'
                    }`}
                  >
                    <span dir="auto" className="block truncate">
                      {uni}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={isOtherUni}
                onClick={() => {
                  setIsOtherUni(true);
                  setError(null);
                }}
                className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold text-center border transition-all active:scale-[0.98] cursor-pointer ${
                  isOtherUni
                    ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                    : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-dashed border-slate-300 dark:border-slate-600'
                }`}
              >
                {t.checkIn.otherUniversityLabel}
              </button>
            </div>

            {isOtherUni && (
              <input
                type="text"
                aria-label={t.checkIn.otherUniversityLabel}
                value={otherUniText}
                maxLength={BLUEPRINT_LIMITS.UNIVERSITY_MAX}
                onChange={(e) => {
                  setOtherUniText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.checkIn.otherUniversityPlaceholder}
                className="mt-2 w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
              />
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="edit-student-phone"
              className="flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              <span>{t.checkIn.phoneLabel}</span>
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                {t.checkIn.optionalTag}
              </span>
            </label>
            <input
              id="edit-student-phone"
              type="tel"
              value={phone}
              maxLength={BLUEPRINT_LIMITS.PHONE_MAX}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.checkIn.phonePlaceholder}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm tabular-nums text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs sm:text-sm font-medium text-[#DC2626] dark:text-red-400">
              {error}
            </p>
          )}

          {/* Action Buttons */}
          <div className="pt-1 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] font-semibold text-sm transition-all cursor-pointer"
            >
              {t.checkout.cancelButton}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.98] dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.inside.saveChangesButton}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
