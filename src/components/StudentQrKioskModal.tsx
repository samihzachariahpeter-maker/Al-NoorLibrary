import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, BookOpen, CheckCircle2, Copy, Globe, MonitorSmartphone, X } from 'lucide-react';
import type { Language, LibrarySettings } from '../types';
import type { Translations } from '../utils/i18n';
import { BLUEPRINT_LIMITS, validateCheckInInput } from '../utils/libraryLogic';

interface StudentQrKioskModalProps {
  t: Translations;
  lang: Language;
  settings: LibrarySettings;
  mode: 'qr' | 'kiosk';
  onSwitchToKiosk: () => void;
  onExit: () => void;
  onToggleLang: () => void;
  onCheckIn: (input: {
    studentName: string;
    university: string;
    seatNumber: string;
    phone: string;
  }) => Promise<void>;
  onCopyLinkToast: () => void;
}

export function StudentQrKioskModal({
  t,
  settings,
  mode,
  onSwitchToKiosk,
  onExit,
  onToggleLang,
  onCheckIn,
  onCopyLinkToast,
}: StudentQrKioskModalProps) {
  const [studentName, setStudentName] = useState('');
  const [selectedUni, setSelectedUni] = useState<string>(settings.universities[0] || '');
  const [isOtherUni, setIsOtherUni] = useState(false);
  const [otherUniText, setOtherUniText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const kioskUrl = `${window.location.origin}${window.location.pathname}?kiosk=1`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(kioskUrl);
      onCopyLinkToast();
    } catch {
      onCopyLinkToast();
    }
  };

  const handleKioskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveUni = isOtherUni ? otherUniText : selectedUni;
    const validation = validateCheckInInput({ studentName, university: effectiveUni });

    if (!validation.valid) {
      setError(
        validation.error === 'name_required'
          ? t.checkIn.nameRequired
          : t.checkIn.universityRequired,
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const cleanName = studentName.trim();
      await onCheckIn({
        studentName: cleanName,
        university: effectiveUni,
        seatNumber: '',
        phone: '',
      });
      setSubmittedName(cleanName);
      setStudentName('');
      setOtherUniText('');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'qr') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <div className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-3xl p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 id="qr-modal-title" className="text-lg font-bold text-[#0F172A] dark:text-white">
                {t.qrModal.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.qrModal.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onExit}
              aria-label={t.qrModal.closeButton}
              className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="my-5 flex flex-col items-center">
            <div className="p-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs">
              <QRCodeSVG
                value={kioskUrl}
                size={208}
                level="M"
                bgColor="#ffffff"
                fgColor="#0F172A"
              />
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center max-w-xs">
              {t.qrModal.scanHint}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onSwitchToKiosk}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <MonitorSmartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.qrModal.openKioskButton}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] text-slate-800 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.qrModal.copyLinkButton}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full-screen clean Student Self-Check-In Kiosk Mode
  return (
    <div
      data-testid="student-kiosk-view"
      className="fixed inset-0 z-50 bg-[#F8FAFC] dark:bg-[#0B1120] overflow-y-auto flex flex-col"
    >
      <header className="h-14 px-4 sm:px-6 bg-white dark:bg-[#1E293B] border-b border-[#E2E8F0] dark:border-slate-700/70 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5 font-bold text-[#0F172A] dark:text-white">
          <span className="w-8 h-8 rounded-lg bg-[#0F172A] dark:bg-[#F59E0B] text-[#F59E0B] dark:text-[#0F172A] flex items-center justify-center">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>{t.brandName}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[40px] px-3 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>{t.langToggle}</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t.qrModal.exitKiosk}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-lg bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-3xl p-6 sm:p-8 shadow-lg shadow-slate-900/[0.05] dark:shadow-black/30">
          {submittedName ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#059669] dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
                {t.qrModal.kioskSuccessTitle}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300">
                {t.qrModal.kioskSuccessDesc(submittedName)}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedName(null)}
                className="mt-4 w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] font-bold text-base transition-all cursor-pointer"
              >
                {t.qrModal.kioskNextStudent}
              </button>
            </div>
          ) : (
            <form onSubmit={handleKioskSubmit} className="space-y-6" noValidate>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
                  {t.qrModal.kioskTitle}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {t.qrModal.kioskSubtitle}
                </p>
              </div>

              <div>
                <label
                  htmlFor="kiosk-student-name"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.checkIn.studentNameLabel} <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="kiosk-student-name"
                  type="text"
                  value={studentName}
                  maxLength={BLUEPRINT_LIMITS.STUDENT_NAME_MAX}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.checkIn.studentNamePlaceholder}
                  autoFocus
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-base text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  {t.checkIn.universityLabel} <span className="text-[#DC2626]">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2.5">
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
                        className={`min-h-[48px] px-2.5 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                            : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#D97706]/60'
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
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl text-sm font-semibold border transition-all active:scale-[0.98] cursor-pointer ${
                      isOtherUni
                        ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-800 dark:text-slate-200 border-dashed border-slate-300 dark:border-slate-600'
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
                    className="mt-2.5 w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
                  />
                )}
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[56px] px-6 py-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 active:scale-[0.98] text-white dark:text-[#0F172A] font-bold text-base shadow-sm cursor-pointer transition-all"
              >
                {t.qrModal.kioskSubmit}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
