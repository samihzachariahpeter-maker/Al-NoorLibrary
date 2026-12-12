import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  CloudOff,
  Link2,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { LibrarySettings, PricingMode } from '../types';
import type { Translations } from '../utils/i18n';
import {
  BLUEPRINT_LIMITS,
  hashPin,
  isValidAppsScriptUrl,
  isValidPinFormat,
} from '../utils/libraryLogic';

interface SettingsTabProps {
  t: Translations;
  settings: LibrarySettings;
  isLocked: boolean;
  hasSampleData: boolean;
  savedStudentCount: number;
  user: User | null;
  cloudReady: boolean;
  authBusy: boolean;
  cloudError: string | null;
  onRequestUnlock: () => void;
  onUpdateSettings: (patch: Partial<LibrarySettings>) => Promise<void>;
  onConnectCloud: () => Promise<void>;
  onDisconnectCloud: () => Promise<void>;
  onClearSampleData: () => Promise<void>;
  onReloadSampleData: () => Promise<void>;
  onClearStudentDirectory: () => Promise<void>;
  onToast: (message: string) => void;
}

export function SettingsTab({
  t,
  settings,
  isLocked,
  hasSampleData,
  savedStudentCount,
  user,
  cloudReady,
  authBusy,
  cloudError,
  onRequestUnlock,
  onUpdateSettings,
  onConnectCloud,
  onDisconnectCloud,
  onClearSampleData,
  onReloadSampleData,
  onClearStudentDirectory,
  onToast,
}: SettingsTabProps) {
  const [maxSeatsDraft, setMaxSeatsDraft] = useState(String(settings.maxSeats));
  const [priceDraft, setPriceDraft] = useState(String(settings.priceAmount));
  const [currencyDraft, setCurrencyDraft] = useState(settings.currency);
  const [newUni, setNewUni] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [confirmClearDirectory, setConfirmClearDirectory] = useState(false);
  const [appsScriptDraft, setAppsScriptDraft] = useState(settings.appsScriptUrl || '');
  const [appsScriptError, setAppsScriptError] = useState<string | null>(null);

  if (isLocked) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-8 text-center space-y-4 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#F59E0B] flex items-center justify-center">
          <Lock className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-bold text-[#0F172A] dark:text-white">
          {t.settings.lockedTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t.settings.lockedDesc}
        </p>
        <button
          type="button"
          onClick={onRequestUnlock}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Unlock className="w-4 h-4" aria-hidden="true" />
          <span>{t.settings.unlockButton}</span>
        </button>
      </div>
    );
  }

  const handleSaveCapacityAndPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSeats = Math.max(
      BLUEPRINT_LIMITS.MAX_SEATS_MIN,
      Math.min(BLUEPRINT_LIMITS.MAX_SEATS_MAX, Number(maxSeatsDraft) || settings.maxSeats),
    );
    const parsedPrice = Math.max(0, Number(priceDraft) || 0);
    const cleanCurrency = currencyDraft.trim() || 'SDG';
    setMaxSeatsDraft(String(parsedSeats));
    setPriceDraft(String(parsedPrice));
    setCurrencyDraft(cleanCurrency);
    await onUpdateSettings({
      maxSeats: parsedSeats,
      priceAmount: parsedPrice,
      currency: cleanCurrency,
    });
    onToast(t.settings.savedToast);
  };

  const handleTogglePricingMode = async (mode: PricingMode) => {
    await onUpdateSettings({ pricingMode: mode });
    onToast(t.settings.savedToast);
  };

  const handleAddUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newUni.trim();
    if (!trimmed) return;
    if (settings.universities.includes(trimmed)) {
      setNewUni('');
      return;
    }
    const next = [...settings.universities, trimmed].slice(0, BLUEPRINT_LIMITS.UNIVERSITIES_MAX_COUNT);
    await onUpdateSettings({ universities: next });
    setNewUni('');
    onToast(t.settings.savedToast);
  };

  const handleRemoveUniversity = async (uni: string) => {
    const next = settings.universities.filter((u) => u !== uni);
    await onUpdateSettings({ universities: next });
    onToast(t.settings.savedToast);
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(newPin)) {
      setPinError(t.settings.pinInvalid);
      return;
    }
    setPinError(null);
    await onUpdateSettings({ pinHash: hashPin(newPin) });
    setNewPin('');
    onToast(t.settings.pinSavedToast);
  };

  const handleRemovePin = async () => {
    await onUpdateSettings({ pinHash: '' });
    onToast(t.settings.pinRemovedToast);
  };

  const handleSaveAppsScriptUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = appsScriptDraft.trim();
    if (!trimmed) {
      setAppsScriptError(null);
      await onUpdateSettings({ appsScriptUrl: '' });
      onToast(t.settings.appsScriptClearedToast);
      return;
    }
    if (!isValidAppsScriptUrl(trimmed)) {
      setAppsScriptError(t.settings.appsScriptInvalid);
      return;
    }
    setAppsScriptError(null);
    await onUpdateSettings({ appsScriptUrl: trimmed });
    onToast(t.settings.appsScriptSavedToast);
  };

  const handleClearAppsScriptUrl = async () => {
    setAppsScriptDraft('');
    setAppsScriptError(null);
    await onUpdateSettings({ appsScriptUrl: '' });
    onToast(t.settings.appsScriptClearedToast);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-[#0F172A] dark:text-white tracking-tight">
        {t.settings.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Capacity, Pricing, PIN */}
        <div className="lg:col-span-7 space-y-6">
          {/* Capacity & Pricing Form */}
          <form
            onSubmit={handleSaveCapacityAndPricing}
            className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20"
          >
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                {t.settings.capacityAndPricingTitle}
              </h2>
            </div>

            {/* Max Seat Capacity */}
            <div>
              <label
                htmlFor="settings-max-seats"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.settings.maxSeatsLabel}
              </label>
              <input
                id="settings-max-seats"
                type="number"
                min={BLUEPRINT_LIMITS.MAX_SEATS_MIN}
                max={BLUEPRINT_LIMITS.MAX_SEATS_MAX}
                value={maxSeatsDraft}
                onChange={(e) => setMaxSeatsDraft(e.target.value)}
                onBlur={handleSaveCapacityAndPricing}
                className="w-full sm:w-48 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num tabular-nums text-base font-bold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
              />
            </div>

            {/* Pricing Mode Toggle */}
            <div>
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
                {t.settings.pricingModeLabel}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={settings.pricingMode === 'flat'}
                  onClick={() => handleTogglePricingMode('flat')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    settings.pricingMode === 'flat'
                      ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                      : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#D97706]/50'
                  }`}
                >
                  {t.settings.flatDaily}
                </button>
                <button
                  type="button"
                  aria-pressed={settings.pricingMode === 'hourly'}
                  onClick={() => handleTogglePricingMode('hourly')}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    settings.pricingMode === 'hourly'
                      ? 'bg-[#0F172A] dark:bg-[#F59E0B] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#F59E0B] shadow-xs'
                      : 'bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-700 dark:text-slate-200 border-[#E2E8F0] dark:border-slate-700 hover:border-[#D97706]/50'
                  }`}
                >
                  {t.settings.hourlyRate}
                </button>
              </div>
              {settings.pricingMode === 'hourly' && (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.settings.hourlyNote}
                </p>
              )}
            </div>

            {/* Amount & Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-price-amount"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.settings.priceAmountLabel}
                </label>
                <input
                  id="settings-price-amount"
                  type="number"
                  min={0}
                  max={BLUEPRINT_LIMITS.MAX_AMOUNT}
                  value={priceDraft}
                  onChange={(e) => setPriceDraft(e.target.value)}
                  onBlur={handleSaveCapacityAndPricing}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num tabular-nums text-base font-bold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-currency"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.settings.currencyLabel}
                </label>
                <input
                  id="settings-currency"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.CURRENCY_MAX}
                  value={currencyDraft}
                  onChange={(e) => setCurrencyDraft(e.target.value)}
                  onBlur={handleSaveCapacityAndPricing}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm font-semibold text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B] focus:border-[#D97706] dark:focus:border-[#F59E0B]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] text-sm font-bold shadow-xs transition-all cursor-pointer"
            >
              {t.checkout.saveChangesButton}
            </button>
          </form>

          {/* Cashier 4-Digit PIN */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {t.settings.securityTitle}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  {settings.pinHash ? t.settings.pinEnabledLabel : t.settings.pinDisabledLabel}
                </p>
              </div>
            </div>

            <form onSubmit={handleSetPin} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                aria-label={t.settings.newPinPlaceholder}
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setPinError(null);
                }}
                placeholder={t.settings.newPinPlaceholder}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num text-base tracking-widest text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
              />
              <button
                type="submit"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#F59E0B] hover:bg-slate-800 dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] text-sm font-bold whitespace-nowrap transition-all cursor-pointer"
              >
                {t.settings.setPinButton}
              </button>
              {settings.pinHash && (
                <button
                  type="button"
                  onClick={handleRemovePin}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 text-[#DC2626] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 active:scale-[0.98] text-sm font-semibold whitespace-nowrap transition-all cursor-pointer"
                >
                  {t.settings.removePinButton}
                </button>
              )}
            </form>
            {pinError ? (
              <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-red-400">
                {pinError}
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.pinHint}</p>
            )}
          </div>
        </div>

        {/* Right Column: Universities Manager, Cloud Sync, Directory & Demo Data */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick-Tap Universities */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                {t.settings.universitiesTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.settings.universitiesDesc}
              </p>
            </div>

            <form onSubmit={handleAddUniversity} className="flex gap-2">
              <input
                type="text"
                aria-label={t.settings.addUniversityPlaceholder}
                maxLength={BLUEPRINT_LIMITS.UNIVERSITY_MAX}
                value={newUni}
                onChange={(e) => setNewUni(e.target.value)}
                placeholder={t.settings.addUniversityPlaceholder}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 text-white dark:text-[#0F172A] active:scale-[0.98] text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t.settings.addButton}</span>
              </button>
            </form>

            <ul className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {settings.universities.map((uni) => (
                <li
                  key={uni}
                  className="py-2.5 flex items-center justify-between gap-2 text-sm text-slate-800 dark:text-slate-200"
                >
                  <span className="truncate font-medium">{uni}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveUniversity(uni)}
                    aria-label={t.settings.removeUniversityAria(uni)}
                    className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Cloud Sync (Firebase Firestore) */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <div className="flex items-start gap-3">
              {user && cloudReady ? (
                <Cloud className="w-5 h-5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CloudOff className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {t.settings.cloudTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.settings.cloudDesc}
                </p>
              </div>
            </div>

            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {user?.email
                ? t.settings.cloudSyncedAs(user.email)
                : t.settings.cloudLocalOnly}
            </div>

            {cloudError && (
              <p role="alert" className="text-xs text-[#DC2626] dark:text-red-400">
                {cloudError}
              </p>
            )}

            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={onDisconnectCloud}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] text-sm font-semibold transition-all cursor-pointer"
              >
                {t.settings.cloudSignOut}
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onConnectCloud}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D97706]/50 dark:border-[#F59E0B]/50 text-[#B45309] dark:text-[#F59E0B] bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 active:scale-[0.98] text-sm font-semibold transition-all cursor-pointer"
              >
                {t.settings.cloudSignIn}
              </button>
            )}
          </div>

          {/* Optional Google Apps Script Webhook URL */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <div className="flex items-start gap-3">
              <Link2 className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {t.settings.appsScriptTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.settings.appsScriptDesc}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveAppsScriptUrl} className="space-y-2.5">
              <input
                type="url"
                dir="ltr"
                aria-label={t.settings.appsScriptTitle}
                maxLength={BLUEPRINT_LIMITS.APPS_SCRIPT_URL_MAX}
                value={appsScriptDraft}
                onChange={(e) => {
                  setAppsScriptDraft(e.target.value);
                  if (appsScriptError) setAppsScriptError(null);
                }}
                placeholder={t.settings.appsScriptPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-700 font-mono-num text-xs text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#F59E0B]"
              />

              {appsScriptError && (
                <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-red-400">
                  {appsScriptError}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#F59E0B] dark:hover:bg-amber-400 active:scale-[0.98] text-white dark:text-[#0F172A] text-xs sm:text-sm font-bold transition-all cursor-pointer"
                >
                  {t.settings.appsScriptSaveButton}
                </button>
                {settings.appsScriptUrl && (
                  <button
                    type="button"
                    onClick={() => void handleClearAppsScriptUrl()}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                  >
                    {t.settings.appsScriptClearButton}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Returning Student Directory Management */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-3.5 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-[#D97706] dark:text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {t.settings.directoryTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.settings.directoryDesc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
              <span
                data-testid="saved-students-count"
                className="text-sm font-bold text-[#0F172A] dark:text-white tabular-nums"
              >
                {t.settings.savedStudentsLabel(savedStudentCount)}
              </span>

              {confirmClearDirectory ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClearDirectory(false)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    {t.checkout.cancelButton}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onClearStudentDirectory();
                      setConfirmClearDirectory(false);
                      onToast(t.settings.directoryClearedToast);
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#DC2626] hover:bg-red-700 active:scale-95 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.settings.clearDirectoryConfirm}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={savedStudentCount === 0}
                  onClick={() => setConfirmClearDirectory(true)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-red-200 dark:border-red-900/60 text-[#DC2626] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-45 disabled:cursor-not-allowed active:scale-95 text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.settings.clearDirectoryButton}</span>
                </button>
              )}
            </div>
          </div>

          {/* Demo Sample Data Controls */}
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-slate-700/70 rounded-2xl p-5 sm:p-6 space-y-3 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/20">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">
              {t.settings.sampleTitle}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {hasSampleData ? (
                <button
                  type="button"
                  onClick={async () => {
                    await onClearSampleData();
                    onToast(t.settings.sampleClearedToast);
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 active:scale-[0.98] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.settings.clearSampleButton}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await onReloadSampleData();
                    onToast(t.settings.sampleLoadedToast);
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t.settings.reloadSampleButton}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
