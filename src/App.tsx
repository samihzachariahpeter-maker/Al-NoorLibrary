import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CashboxTab } from './components/CashboxTab';
import { CheckoutModal } from './components/CheckoutModal';
import { CurrentlyInsideTab } from './components/CurrentlyInsideTab';
import { DeleteActiveStudentModal } from './components/DeleteActiveStudentModal';
import { EditActiveStudentModal } from './components/EditActiveStudentModal';
import { FastCheckInTab } from './components/FastCheckInTab';
import { Header } from './components/Header';
import { LiveStatusBar } from './components/LiveStatusBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PinPromptModal } from './components/PinPromptModal';
import { SettingsTab } from './components/SettingsTab';
import { StudentQrKioskModal } from './components/StudentQrKioskModal';
import { useLibraryStore } from './hooks/useLibraryStore';
import type { AppTab, PaymentMethod, StudentSession } from './types';
import { TRANSLATIONS } from './utils/i18n';
import { formatMoney, getCapacityStatus } from './utils/libraryLogic';

export default function App() {
  const store = useLibraryStore();
  const t = TRANSLATIONS[store.lang];

  const [activeTab, setActiveTab] = useState<AppTab>('checkin');
  const [now, setNow] = useState(() => Date.now());
  const [qrMode, setQrMode] = useState<'none' | 'qr' | 'kiosk'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('kiosk') === '1' ? 'kiosk' : 'none';
  });

  const [checkoutTarget, setCheckoutTarget] = useState<{
    session: StudentSession;
    mode: 'checkout' | 'edit';
  } | null>(null);
  const [editActiveTarget, setEditActiveTarget] = useState<StudentSession | null>(null);
  const [deleteActiveTarget, setDeleteActiveTarget] = useState<StudentSession | null>(null);

  const [settingsUnlocked, setSettingsUnlocked] = useState(false);
  const [pendingPinAction, setPendingPinAction] = useState<(() => void) | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Keep live clock synced every 15s (catches every minute & midnight rollover)
  // plus immediately on window focus / tab wake after being left open overnight
  useEffect(() => {
    const refreshClock = () => setNow(Date.now());
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshClock();
      }
    };
    const timer = window.setInterval(refreshClock, 15000);
    window.addEventListener('focus', refreshClock);
    window.addEventListener('pageshow', refreshClock);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshClock);
      window.removeEventListener('pageshow', refreshClock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const activeSessions = useMemo(
    () =>
      store.sessions
        .filter((s) => s.status === 'active')
        .sort((a, b) => b.checkInTime - a.checkInTime),
    [store.sessions],
  );

  const completedSessions = useMemo(
    () =>
      store.sessions
        .filter((s) => s.status === 'completed')
        .sort((a, b) => b.checkOutTime - a.checkOutTime),
    [store.sessions],
  );

  const hasSampleData = useMemo(
    () => store.sessions.some((s) => s.isSample),
    [store.sessions],
  );

  const capacity = useMemo(
    () => getCapacityStatus(activeSessions.length, store.settings.maxSeats),
    [activeSessions.length, store.settings.maxSeats],
  );

  const requirePinIfSet = useCallback(
    (action: () => void) => {
      if (!store.settings.pinHash) {
        action();
        return;
      }
      setPendingPinAction(() => action);
    },
    [store.settings.pinHash],
  );

  const handleSelectTab = (tab: AppTab) => {
    if (tab !== 'settings') {
      setSettingsUnlocked(false);
    }
    setActiveTab(tab);
  };

  const handleCheckIn = async (input: {
    studentName: string;
    university: string;
    seatNumber: string;
    phone: string;
  }) => {
    const created = await store.checkInStudent(input);
    setNow(Date.now());
    showToast(t.checkIn.checkedInToast(created.studentName));
  };

  const handleConfirmPayment = async (payment: {
    amountPaid: number;
    paymentMethod: Exclude<PaymentMethod, 'none'>;
    bankakRef: string;
  }) => {
    if (!checkoutTarget) return;
    const { session, mode } = checkoutTarget;
    if (mode === 'edit') {
      await store.editCompletedPayment(session.id, payment);
      showToast(t.checkout.updatedToast);
    } else {
      await store.checkoutStudent(session.id, payment);
      showToast(
        t.checkout.paidToast(
          session.studentName,
          formatMoney(payment.amountPaid, store.settings.currency, store.lang),
        ),
      );
    }
    setNow(Date.now());
    setCheckoutTarget(null);
  };

  const handleUndoCheckout = async (session: StudentSession) => {
    await store.undoCheckout(session.id);
    showToast(t.cashbox.undoToast(session.studentName));
  };

  const handleExitQrOrKiosk = () => {
    setQrMode('none');
    const url = new URL(window.location.href);
    if (url.searchParams.has('kiosk')) {
      url.searchParams.delete('kiosk');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100">
      <Header
        t={t}
        lang={store.lang}
        theme={store.theme}
        activeTab={activeTab}
        activeCount={activeSessions.length}
        onSelectTab={handleSelectTab}
        onToggleLang={store.toggleLang}
        onToggleTheme={store.toggleTheme}
      />

      <LiveStatusBar
        t={t}
        capacity={capacity}
        checkedOutToday={completedSessions.length}
        onGoToInside={() => handleSelectTab('inside')}
        onGoToCashbox={() => handleSelectTab('cashbox')}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-20 md:pb-10">
        {activeTab === 'checkin' && (
          <FastCheckInTab
            t={t}
            lang={store.lang}
            settings={store.settings}
            capacity={capacity}
            activeSessions={activeSessions}
            studentDirectory={store.studentDirectory}
            now={now}
            onCheckIn={handleCheckIn}
            onOpenQrMode={() => setQrMode('qr')}
            onGoToInside={() => handleSelectTab('inside')}
          />
        )}

        {activeTab === 'inside' && (
          <CurrentlyInsideTab
            t={t}
            lang={store.lang}
            settings={store.settings}
            activeSessions={activeSessions}
            hasSampleData={hasSampleData}
            now={now}
            onStartCheckout={(session) => setCheckoutTarget({ session, mode: 'checkout' })}
            onStartEditActive={(session) => setEditActiveTarget(session)}
            onStartDeleteActive={(session) => setDeleteActiveTarget(session)}
            onGoToCheckIn={() => handleSelectTab('checkin')}
            onClearSampleData={async () => {
              await store.clearSampleData();
              showToast(t.settings.sampleClearedToast);
            }}
          />
        )}

        {activeTab === 'cashbox' && (
          <CashboxTab
            t={t}
            lang={store.lang}
            settings={store.settings}
            completedSessions={completedSessions}
            activeCount={activeSessions.length}
            archives={store.archives}
            now={now}
            onEditSession={(session) => setCheckoutTarget({ session, mode: 'edit' })}
            onUndoSession={handleUndoCheckout}
            onRequestCloseDay={requirePinIfSet}
            onCloseDayConfirmed={store.closeDay}
            onToast={showToast}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            t={t}
            settings={store.settings}
            isLocked={Boolean(store.settings.pinHash) && !settingsUnlocked}
            hasSampleData={hasSampleData}
            savedStudentCount={store.studentDirectory.length}
            user={store.user}
            cloudReady={store.cloudReady}
            authBusy={store.authBusy}
            cloudError={store.cloudError}
            onRequestUnlock={() => requirePinIfSet(() => setSettingsUnlocked(true))}
            onUpdateSettings={store.updateSettings}
            onConnectCloud={store.connectCloud}
            onDisconnectCloud={store.disconnectCloud}
            onClearSampleData={store.clearSampleData}
            onReloadSampleData={store.reloadSampleData}
            onClearStudentDirectory={store.clearStudentDirectory}
            onToast={showToast}
          />
        )}
      </main>

      <MobileBottomNav
        t={t}
        activeTab={activeTab}
        activeCount={activeSessions.length}
        onSelectTab={handleSelectTab}
      />

      {/* Checkout / Edit Payment Modal */}
      {checkoutTarget && (
        <CheckoutModal
          t={t}
          lang={store.lang}
          settings={store.settings}
          session={checkoutTarget.session}
          mode={checkoutTarget.mode}
          now={now}
          onConfirm={handleConfirmPayment}
          onClose={() => setCheckoutTarget(null)}
        />
      )}

      {/* Edit Active Student Modal */}
      {editActiveTarget && (
        <EditActiveStudentModal
          t={t}
          settings={store.settings}
          session={editActiveTarget}
          onSave={async (updates) => {
            await store.editActiveStudent(editActiveTarget.id, updates);
            showToast(t.inside.editedToast(updates.studentName.trim()));
            setEditActiveTarget(null);
          }}
          onClose={() => setEditActiveTarget(null)}
        />
      )}

      {/* Delete Active Student Confirmation Modal */}
      {deleteActiveTarget && (
        <DeleteActiveStudentModal
          t={t}
          session={deleteActiveTarget}
          onConfirm={async () => {
            const removedName = deleteActiveTarget.studentName;
            await store.deleteActiveStudent(deleteActiveTarget.id);
            showToast(t.inside.deletedToast(removedName));
            setDeleteActiveTarget(null);
          }}
          onClose={() => setDeleteActiveTarget(null)}
        />
      )}

      {/* Student QR & Kiosk Self-Check-In Modal */}
      {qrMode !== 'none' && (
        <StudentQrKioskModal
          t={t}
          lang={store.lang}
          settings={store.settings}
          mode={qrMode}
          onSwitchToKiosk={() => setQrMode('kiosk')}
          onExit={handleExitQrOrKiosk}
          onToggleLang={store.toggleLang}
          onCheckIn={handleCheckIn}
          onCopyLinkToast={() => showToast(t.qrModal.linkCopied)}
        />
      )}

      {/* 4-Digit Cashier PIN Verification Modal */}
      {pendingPinAction && (
        <PinPromptModal
          t={t}
          pinHash={store.settings.pinHash}
          onSuccess={() => {
            const fn = pendingPinAction;
            setPendingPinAction(null);
            fn();
          }}
          onClose={() => setPendingPinAction(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:end-6 z-50 flex justify-center md:justify-end pointer-events-none"
        >
          <div className="animate-toast-in pointer-events-auto px-4 py-3 rounded-2xl bg-[#0F172A] dark:bg-[#1E293B] text-white border border-slate-800 dark:border-[#F59E0B]/40 text-sm font-semibold shadow-xl shadow-slate-950/20 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
