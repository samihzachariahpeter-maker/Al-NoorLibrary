import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, History, QrCode, UserPlus } from 'lucide-react';
import type {
  CapacityStatus,
  DirectoryStudent,
  Language,
  LibrarySettings,
  StudentSession,
} from '../types';
import type { Translations } from '../utils/i18n';
import {
  BLUEPRINT_LIMITS,
  formatDuration,
  formatTimeClock,
  hasActiveDuplicateName,
  searchStudentDirectory,
  validateCheckInInput,
} from '../utils/libraryLogic';

interface FastCheckInTabProps {
  t: Translations;
  lang: Language;
  settings: LibrarySettings;
  capacity: CapacityStatus;
  activeSessions: StudentSession[];
  studentDirectory: DirectoryStudent[];
  now: number;
  onCheckIn: (input: {
    studentName: string;
    university: string;
    seatNumber: string;
    phone: string;
  }) => Promise<void>;
  onOpenQrMode: () => void;
  onGoToInside: () => void;
}

export function FastCheckInTab({
  t,
  lang,
  settings,
  capacity,
  activeSessions,
  studentDirectory,
  now,
  onCheckIn,
  onOpenQrMode,
  onGoToInside,
}: FastCheckInTabProps) {
  const [studentName, setStudentName] = useState('');
  const [selectedUni, setSelectedUni] = useState<string>(settings.universities[0] || '');
  const [isOtherUni, setIsOtherUni] = useState(false);
  const [otherUniText, setOtherUniText] = useState('');
  const [seatNumber, setSeatNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [pendingDuplicate, setPendingDuplicate] = useState<{
    studentName: string;
    university: string;
    seatNumber: string;
    phone: string;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<HTMLDivElement>(null);

  const effectiveUniversity = isOtherUni ? otherUniText : selectedUni;

  const suggestions = useMemo(
    () => searchStudentDirectory(studentDirectory, studentName, 6),
    [studentDirectory, studentName],
  );

  const showSuggestions =
    isSuggestionsOpen && studentName.trim().length > 0 && suggestions.length > 0;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        autocompleteRef.current &&
        !autocompleteRef.current.contains(event.target as Node)
      ) {
        setIsSuggestionsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelectSuggestion = (student: DirectoryStudent) => {
    setStudentName(student.studentName);
    const matchedPreset = settings.universities.find(
      (uni) => uni.trim().toLowerCase() === student.university.trim().toLowerCase(),
    );
    if (matchedPreset) {
      setSelectedUni(matchedPreset);
      setIsOtherUni(false);
      setOtherUniText('');
    } else {
      setIsOtherUni(true);
      setOtherUniText(student.university);
    }
    setPhone(student.phone || '');
    setIsSuggestionsOpen(false);
    setHighlightedIndex(-1);
    setError(null);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsSuggestionsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const handleSelectPreset = (uni: string) => {
    setSelectedUni(uni);
    setIsOtherUni(false);
    setError(null);
  };

  const handleSelectOther = () => {
    setIsOtherUni(true);
    setError(null);
  };

  const performCheckIn = async (payload: {
    studentName: string;
    university: string;
    seatNumber: string;
    phone: string;
  }) => {
    setSubmitting(true);
    try {
      await onCheckIn(payload);
      setStudentName('');
      setSeatNumber('');
      setPhone('');
      setIsSuggestionsOpen(false);
      setHighlightedIndex(-1);
      setPendingDuplicate(null);
      if (isOtherUni) {
        setOtherUniText('');
      }
      nameInputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckInInput({
      studentName,
      university: effectiveUniversity,
      seatNumber,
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
    const payload = {
      studentName,
      university: effectiveUniversity,
      seatNumber,
      phone,
    };

    if (hasActiveDuplicateName(activeSessions, studentName)) {
      setPendingDuplicate(payload);
      return;
    }

    await performCheckIn(payload);
  };

  const recentArrivals = activeSessions.slice(0, 4);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
      {/* Left Column: Cashier Fast Check-In Form */}
      <div className="lg:col-span-7 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-3.5 sm:p-6 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
        <div className="mb-3 sm:mb-5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-base sm:text-2xl font-bold text-[#0F172A] dark:text-white tracking-tight truncate">
              {t.checkIn.title}
            </h1>
            <p className="hidden sm:block mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.checkIn.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQrMode}
            className="lg:hidden min-h-[36px] px-2.5 py-1.5 rounded-xl border border-[#D97706]/45 dark:border-[#F59E0B]/45 text-[#B45309] dark:text-[#F59E0B] bg-amber-50/80 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 active:scale-95 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.checkIn.qrButton}</span>
          </button>
        </div>

        {capacity.isFull && (
          <div
            role="alert"
            className="mb-3 sm:mb-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/70 flex items-start gap-2 text-xs sm:text-sm text-[#DC2626] dark:text-red-300"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.checkIn.fullWarning}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-5" noValidate>
          {/* Student Name with Returning Student Autocomplete */}
          <div ref={autocompleteRef} className="relative">
            <label
              htmlFor="checkin-student-name"
              className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1 sm:mb-1.5"
            >
              {t.checkIn.studentNameLabel} <span className="text-[#DC2626] dark:text-red-400">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="checkin-student-name"
              type="text"
              role="combobox"
              aria-expanded={showSuggestions}
              aria-autocomplete="list"
              aria-controls={showSuggestions ? 'returning-student-listbox' : undefined}
              value={studentName}
              maxLength={BLUEPRINT_LIMITS.STUDENT_NAME_MAX}
              onFocus={() => {
                if (studentName.trim().length > 0) {
                  setIsSuggestionsOpen(true);
                }
              }}
              onChange={(e) => {
                setStudentName(e.target.value);
                setIsSuggestionsOpen(e.target.value.trim().length > 0);
                setHighlightedIndex(-1);
                if (error) setError(null);
              }}
              onKeyDown={handleNameKeyDown}
              placeholder={t.checkIn.studentNamePlaceholder}
              autoComplete="off"
              className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm sm:text-base text-[#0F172A] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B] transition-colors"
            />

            {showSuggestions && (
              <div
                id="returning-student-listbox"
                role="listbox"
                aria-label={t.checkIn.returningSuggestionsLabel}
                className="absolute inset-x-0 top-full mt-1.5 z-30 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/40 overflow-hidden max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/60"
              >
                {suggestions.map((student, index) => {
                  const isHighlighted = index === highlightedIndex;
                  return (
                    <button
                      key={student.id}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectSuggestion(student)}
                      className={`w-full min-h-[48px] px-3.5 py-2.5 text-start flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-amber-50/90 dark:bg-amber-950/40'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <History
                          className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div
                            dir="auto"
                            className="font-semibold text-sm text-[#0F172A] dark:text-white truncate"
                          >
                            {student.studentName}
                          </div>
                          <div
                            dir="auto"
                            className="text-xs text-slate-500 dark:text-slate-400 truncate"
                          >
                            {student.university}
                          </div>
                        </div>
                      </div>
                      {student.phone && (
                        <span
                          dir="ltr"
                          className="text-xs font-semibold tabular-nums text-[#D97706] dark:text-[#F59E0B] shrink-0"
                        >
                          {student.phone}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* University Quick-Tap Presets + Other */}
          <div>
            <span className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5 sm:mb-2">
              {t.checkIn.universityLabel} <span className="text-[#DC2626] dark:text-red-400">*</span>
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
              {settings.universities.map((uni) => {
                const active = !isOtherUni && selectedUni === uni;
                return (
                  <button
                    key={uni}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectPreset(uni)}
                    className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-center border transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D97706] dark:focus-visible:outline-[#F59E0B] ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#D97706]/60 dark:hover:border-[#F59E0B]/60 hover:bg-amber-50/50 dark:hover:bg-slate-800'
                    }`}
                    title={uni}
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
                onClick={handleSelectOther}
                className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-center border transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D97706] dark:focus-visible:outline-[#F59E0B] ${
                  isOtherUni
                    ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                    : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-dashed border-slate-300 dark:border-slate-600 hover:border-[#D97706]/60 dark:hover:border-[#F59E0B]/60'
                }`}
              >
                {t.checkIn.otherUniversityLabel}
              </button>
            </div>

            {isOtherUni && (
              <div className="mt-2">
                <label htmlFor="checkin-other-uni" className="sr-only">
                  {t.checkIn.otherUniversityLabel}
                </label>
                <input
                  id="checkin-other-uni"
                  type="text"
                  value={otherUniText}
                  maxLength={BLUEPRINT_LIMITS.UNIVERSITY_MAX}
                  onChange={(e) => {
                    setOtherUniText(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.checkIn.otherUniversityPlaceholder}
                  autoFocus
                  className="w-full min-h-[42px] sm:min-h-[46px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
                />
              </div>
            )}
          </div>

          {/* Optional Seat Number & Phone (2-column even on phone to fit cleanly) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div>
              <label
                htmlFor="checkin-seat"
                className="flex items-center justify-between gap-1 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1 sm:mb-1.5"
              >
                <span className="truncate">{t.checkIn.seatLabel}</span>
                <span className="hidden sm:inline text-xs font-normal text-slate-500 dark:text-slate-400">
                  {t.checkIn.optionalTag}
                </span>
              </label>
              <input
                id="checkin-seat"
                type="text"
                value={seatNumber}
                maxLength={BLUEPRINT_LIMITS.SEAT_MAX}
                onChange={(e) => setSeatNumber(e.target.value)}
                placeholder={t.checkIn.seatPlaceholder}
                className="w-full min-h-[42px] sm:min-h-[46px] px-3 sm:px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm tabular-nums text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
              />
            </div>

            <div>
              <label
                htmlFor="checkin-phone"
                className="flex items-center justify-between gap-1 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1 sm:mb-1.5"
              >
                <span className="truncate">{t.checkIn.phoneLabel}</span>
                <span className="hidden sm:inline text-xs font-normal text-slate-500 dark:text-slate-400">
                  {t.checkIn.optionalTag}
                </span>
              </label>
              <input
                id="checkin-phone"
                type="tel"
                value={phone}
                maxLength={BLUEPRINT_LIMITS.PHONE_MAX}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.checkIn.phonePlaceholder}
                className="w-full min-h-[42px] sm:min-h-[46px] px-3 sm:px-4 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm tabular-nums text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs sm:text-sm font-medium text-[#DC2626] dark:text-red-400">
              {error}
            </p>
          )}

          {/* Primary Submit CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] sm:min-h-[54px] px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.98] dark:bg-[#F59E0B] dark:hover:bg-amber-400 disabled:opacity-60 text-white dark:text-[#0F172A] text-sm sm:text-base font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] dark:focus-visible:outline-[#F59E0B]"
          >
            <UserPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{t.checkIn.submitButton}</span>
          </button>
        </form>
      </div>

      {/* Right Column: Rush-Hour Student QR Mode + Recent Arrivals */}
      <div className="lg:col-span-5 space-y-5">
        {/* Student QR Self-Check-In Panel */}
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#F59E0B] border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center shrink-0">
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                {t.checkIn.qrCardTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.checkIn.qrCardDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenQrMode}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-[#D97706]/50 dark:border-[#F59E0B]/50 text-[#B45309] dark:text-[#F59E0B] bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 active:scale-[0.98] font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D97706]"
          >
            <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.checkIn.qrButton}</span>
          </button>
        </div>

        {/* Recent Arrivals Quick List */}
        <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">
              {t.checkIn.recentArrivals}
            </h2>
            {activeSessions.length > 0 && (
              <button
                type="button"
                onClick={onGoToInside}
                className="text-xs font-semibold text-[#D97706] dark:text-[#F59E0B] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[36px] px-1"
              >
                <span>{t.checkIn.viewAllInside}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>
            )}
          </div>

          {recentArrivals.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
              {t.checkIn.noRecentArrivals}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {recentArrivals.map((session) => (
                <li
                  key={session.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0F172A] dark:text-white truncate">
                      {session.studentName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1 flex items-center gap-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 font-medium truncate max-w-[180px]">
                        {session.university}
                      </span>
                      {session.seatNumber && (
                        <span dir="ltr" className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
                          {session.seatNumber}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="tabular-nums text-xs font-bold text-[#0F172A] dark:text-slate-100">
                      {formatDuration(now - session.checkInTime, lang)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatTimeClock(session.checkInTime, lang)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Duplicate Active Student Warning Prompt */}
      {pendingDuplicate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="duplicate-checkin-title"
          className="fixed inset-0 z-50 bg-[#0B1120]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="duplicate-checkin-title"
                  className="text-lg font-bold text-[#0F172A] dark:text-white"
                >
                  {t.checkIn.duplicateTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {t.checkIn.duplicateMessage}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingDuplicate(null)}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] font-semibold text-sm transition-all cursor-pointer"
              >
                {t.checkIn.duplicateCancel}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void performCheckIn(pendingDuplicate)}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 active:scale-[0.98] disabled:opacity-60 text-white dark:text-[#0F172A] font-bold text-sm shadow-sm transition-all cursor-pointer"
              >
                {t.checkIn.duplicateAddAnyway}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
