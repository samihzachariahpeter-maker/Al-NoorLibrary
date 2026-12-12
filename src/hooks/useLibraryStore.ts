import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type {
  DailyArchive,
  DirectoryStudent,
  Language,
  LibrarySettings,
  PaymentMethod,
  StudentSession,
  ThemeMode,
} from '../types';
import {
  BLUEPRINT_LIMITS,
  buildDirectoryFromSessions,
  buildDirectoryPayload,
  buildSessionPayload,
  calculateCashboxSummary,
  createSampleSessions,
  DEFAULT_SETTINGS,
  generateArchiveId,
  generateSessionId,
  getTodayDayKey,
  postToAppsScript,
  sanitizeText,
  upsertStudentDirectory,
} from '../utils/libraryLogic';

const STORAGE_KEYS = {
  settings: 'alnoor_v1_settings',
  sessions: 'alnoor_v1_sessions',
  archives: 'alnoor_v1_archives',
  directory: 'alnoor_v1_student_directory',
  lang: 'alnoor_v1_lang',
  theme: 'alnoor_v1_theme',
} as const;

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or restricted iframe mode; ignore safely
  }
}

function loadInitialSessions(): StudentSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.sessions);
    if (raw === null) {
      const seeded = createSampleSessions();
      writeLocalJson(STORAGE_KEYS.sessions, seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentSession[]) : [];
  } catch {
    return createSampleSessions();
  }
}

function loadInitialSettings(): LibrarySettings {
  const saved = readLocalJson<Partial<LibrarySettings> | null>(STORAGE_KEYS.settings, null);
  if (!saved) {
    writeLocalJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  }
  const clean: LibrarySettings = {
    maxSeats: typeof saved.maxSeats === 'number' ? saved.maxSeats : DEFAULT_SETTINGS.maxSeats,
    pricingMode: saved.pricingMode === 'hourly' ? 'hourly' : 'flat',
    priceAmount: typeof saved.priceAmount === 'number' ? saved.priceAmount : DEFAULT_SETTINGS.priceAmount,
    currency: typeof saved.currency === 'string' && saved.currency.trim() ? saved.currency : DEFAULT_SETTINGS.currency,
    universities:
      Array.isArray(saved.universities) && saved.universities.length > 0
        ? saved.universities.slice(0, BLUEPRINT_LIMITS.UNIVERSITIES_MAX_COUNT)
        : DEFAULT_SETTINGS.universities,
    pinHash: typeof saved.pinHash === 'string' ? saved.pinHash : '',
    appsScriptUrl: typeof saved.appsScriptUrl === 'string' ? saved.appsScriptUrl : '',
  };
  writeLocalJson(STORAGE_KEYS.settings, clean);
  return clean;
}

function loadInitialDirectory(initialSessions: StudentSession[]): DirectoryStudent[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.directory);
    if (raw === null) {
      const seeded = buildDirectoryFromSessions(initialSessions);
      writeLocalJson(STORAGE_KEYS.directory, seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DirectoryStudent[]) : [];
  } catch {
    return buildDirectoryFromSessions(initialSessions);
  }
}

export function useLibraryStore() {
  const [settings, setSettingsState] = useState<LibrarySettings>(loadInitialSettings);
  const [sessions, setSessionsState] = useState<StudentSession[]>(loadInitialSessions);
  const [archives, setArchivesState] = useState<DailyArchive[]>(() =>
    readLocalJson<DailyArchive[]>(STORAGE_KEYS.archives, []),
  );
  const [studentDirectory, setStudentDirectoryState] = useState<DirectoryStudent[]>(() =>
    loadInitialDirectory(loadInitialSessions()),
  );

  const [lang, setLangState] = useState<Language>(() => {
    const saved = window.localStorage.getItem(STORAGE_KEYS.lang);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const sessionsRef = useRef(sessions);
  sessionsRef.current = sessions;
  const directoryRef = useRef(studentDirectory);
  directoryRef.current = studentDirectory;

  // Apply lang & dir to <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Apply dark mode class to <html>
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Cross-tab instant localStorage sync (supports Student QR Kiosk tab -> Cashier tab)
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.sessions && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as StudentSession[];
          if (Array.isArray(parsed)) setSessionsState(parsed);
        } catch {
          // ignore
        }
      }
      if (event.key === STORAGE_KEYS.settings && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as LibrarySettings;
          if (parsed && typeof parsed.maxSeats === 'number') setSettingsState(parsed);
        } catch {
          // ignore
        }
      }
      if (event.key === STORAGE_KEYS.archives && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as DailyArchive[];
          if (Array.isArray(parsed)) setArchivesState(parsed);
        } catch {
          // ignore
        }
      }
      if (event.key === STORAGE_KEYS.directory && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as DirectoryStudent[];
          if (Array.isArray(parsed)) setStudentDirectoryState(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCloudReady(false);
      }
    });
    return unsub;
  }, []);

  // Firestore real-time sync when signed in with verified account
  const uid = user?.emailVerified ? user.uid : null;

  useEffect(() => {
    if (!authReady || !uid) return;
    let cancelled = false;
    let unsubSettings: (() => void) | undefined;
    let unsubSessions: (() => void) | undefined;
    let unsubArchives: (() => void) | undefined;
    let unsubDirectory: (() => void) | undefined;

    const bootstrapAndListen = async () => {
      const libraryPath = `libraries/${uid}`;
      const libraryDocRef = doc(db, 'libraries', uid);

      try {
        const snap = await getDoc(libraryDocRef);
        if (cancelled) return;

        if (!snap.exists()) {
          const currentSettings = settingsRef.current;
          await setDoc(libraryDocRef, {
            ownerId: uid,
            maxSeats: currentSettings.maxSeats,
            pricingMode: currentSettings.pricingMode,
            priceAmount: currentSettings.priceAmount,
            currency: sanitizeText(currentSettings.currency, BLUEPRINT_LIMITS.CURRENCY_MAX) || 'SDG',
            universities: currentSettings.universities.slice(0, BLUEPRINT_LIMITS.UNIVERSITIES_MAX_COUNT),
            pinHash: currentSettings.pinHash || '',
            appsScriptUrl: sanitizeText(currentSettings.appsScriptUrl || '', BLUEPRINT_LIMITS.APPS_SCRIPT_URL_MAX),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Upload current local sessions once on first cloud setup (bounded <= 20)
          const localSessions = sessionsRef.current.slice(0, 20);
          if (localSessions.length > 0) {
            const batch = writeBatch(db);
            for (const s of localSessions) {
              const sRef = doc(db, 'libraries', uid, 'sessions', s.id);
              batch.set(sRef, {
                ...buildSessionPayload(uid, s),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            await batch.commit();
          }

          // Upload local student directory once on first cloud setup (bounded <= 50)
          const localDirectory = directoryRef.current.slice(0, 50);
          if (localDirectory.length > 0) {
            const dirBatch = writeBatch(db);
            for (const entry of localDirectory) {
              const dRef = doc(db, 'libraries', uid, 'students', entry.id);
              dirBatch.set(dRef, {
                ...buildDirectoryPayload(uid, entry),
                updatedAt: serverTimestamp(),
              });
            }
            await dirBatch.commit();
          }
        }
      } catch (err) {
        if (!cancelled) {
          setCloudError(err instanceof Error ? err.message : 'Cloud sync error');
          handleFirestoreError(err, OperationType.WRITE, libraryPath);
        }
        return;
      }

      if (cancelled) return;

      unsubSettings = onSnapshot(
        libraryDocRef,
        (docSnap) => {
          if (!docSnap.exists()) return;
          const d = docSnap.data();
          const next: LibrarySettings = {
            maxSeats: typeof d.maxSeats === 'number' ? d.maxSeats : DEFAULT_SETTINGS.maxSeats,
            pricingMode: d.pricingMode === 'hourly' ? 'hourly' : 'flat',
            priceAmount: typeof d.priceAmount === 'number' ? d.priceAmount : DEFAULT_SETTINGS.priceAmount,
            currency: typeof d.currency === 'string' ? d.currency : DEFAULT_SETTINGS.currency,
            universities: Array.isArray(d.universities)
              ? (d.universities as string[])
              : DEFAULT_SETTINGS.universities,
            pinHash: typeof d.pinHash === 'string' ? d.pinHash : '',
            appsScriptUrl: typeof d.appsScriptUrl === 'string' ? d.appsScriptUrl : '',
          };
          setSettingsState(next);
          writeLocalJson(STORAGE_KEYS.settings, next);
          setCloudReady(true);
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, libraryPath);
        },
      );

      const sessionsPath = `libraries/${uid}/sessions`;
      const sessionsQuery = query(
        collection(db, 'libraries', uid, 'sessions'),
        where('ownerId', '==', uid),
        limit(200),
      );
      unsubSessions = onSnapshot(
        sessionsQuery,
        (qs) => {
          const items: StudentSession[] = qs.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              studentName: String(d.studentName || ''),
              university: String(d.university || ''),
              seatNumber: String(d.seatNumber || ''),
              phone: String(d.phone || ''),
              checkInTime: Number(d.checkInTime || Date.now()),
              checkOutTime: Number(d.checkOutTime || 0),
              status: d.status === 'completed' ? 'completed' : 'active',
              paymentMethod:
                d.paymentMethod === 'cash' ||
                d.paymentMethod === 'bankak' ||
                d.paymentMethod === 'bban'
                  ? d.paymentMethod
                  : 'none',
              bankakRef: String(d.bankakRef || ''),
              amountPaid: Number(d.amountPaid || 0),
              isSample: Boolean(d.isSample),
              dayKey: String(d.dayKey || getTodayDayKey()),
            };
          });
          items.sort((a, b) => b.checkInTime - a.checkInTime);
          setSessionsState(items);
          writeLocalJson(STORAGE_KEYS.sessions, items);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, sessionsPath);
        },
      );

      const archivesPath = `libraries/${uid}/archives`;
      const archivesQuery = query(
        collection(db, 'libraries', uid, 'archives'),
        where('ownerId', '==', uid),
        limit(30),
      );
      unsubArchives = onSnapshot(
        archivesQuery,
        (qs) => {
          const items: DailyArchive[] = qs.docs.map((docSnap) => {
            const d = docSnap.data();
            const closedAtMs =
              d.closedAt && typeof d.closedAt.toMillis === 'function'
                ? d.closedAt.toMillis()
                : Date.now();
            return {
              id: docSnap.id,
              dayKey: String(d.dayKey || ''),
              totalCash: Number(d.totalCash || 0),
              totalBankak: Number(d.totalBankak || 0),
              totalBban: Number(d.totalBban || 0),
              grandTotal: Number(d.grandTotal || 0),
              totalStudents: Number(d.totalStudents || 0),
              currency: String(d.currency || 'SDG'),
              closedAt: closedAtMs,
            };
          });
          items.sort((a, b) => b.closedAt - a.closedAt);
          setArchivesState(items);
          writeLocalJson(STORAGE_KEYS.archives, items);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, archivesPath);
        },
      );

      const studentsPath = `libraries/${uid}/students`;
      const studentsQuery = query(
        collection(db, 'libraries', uid, 'students'),
        where('ownerId', '==', uid),
        limit(500),
      );
      unsubDirectory = onSnapshot(
        studentsQuery,
        (qs) => {
          const items: DirectoryStudent[] = qs.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              studentName: String(d.studentName || ''),
              university: String(d.university || ''),
              phone: String(d.phone || ''),
              lastVisitAt: Number(d.lastVisitAt || Date.now()),
              visitCount: Math.max(1, Number(d.visitCount || 1)),
            };
          });
          items.sort((a, b) => b.lastVisitAt - a.lastVisitAt);
          setStudentDirectoryState(items);
          writeLocalJson(STORAGE_KEYS.directory, items);
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, studentsPath);
        },
      );
    };

    void bootstrapAndListen().catch((err) => {
      console.error('Firestore bootstrap failed:', err);
    });

    return () => {
      cancelled = true;
      unsubSettings?.();
      unsubSessions?.();
      unsubArchives?.();
      unsubDirectory?.();
    };
  }, [authReady, uid]);

  const setLang = useCallback((next: Language) => setLangState(next), []);
  const toggleLang = useCallback(() => setLangState((prev) => (prev === 'en' ? 'ar' : 'en')), []);
  const toggleTheme = useCallback(() => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')), []);

  const connectCloud = useCallback(async () => {
    setAuthBusy(true);
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Sign-in cancelled');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const disconnectCloud = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setCloudReady(false);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<LibrarySettings>) => {
      const merged: LibrarySettings = {
        ...settingsRef.current,
        ...patch,
        maxSeats: Math.min(
          BLUEPRINT_LIMITS.MAX_SEATS_MAX,
          Math.max(BLUEPRINT_LIMITS.MAX_SEATS_MIN, Math.round(patch.maxSeats ?? settingsRef.current.maxSeats)),
        ),
        priceAmount: Math.min(
          BLUEPRINT_LIMITS.MAX_AMOUNT,
          Math.max(0, Math.round(patch.priceAmount ?? settingsRef.current.priceAmount)),
        ),
        currency:
          sanitizeText(patch.currency ?? settingsRef.current.currency, BLUEPRINT_LIMITS.CURRENCY_MAX) ||
          'SDG',
        universities: (patch.universities ?? settingsRef.current.universities)
          .map((u) => sanitizeText(u, BLUEPRINT_LIMITS.UNIVERSITY_MAX))
          .filter(Boolean)
          .slice(0, BLUEPRINT_LIMITS.UNIVERSITIES_MAX_COUNT),
        appsScriptUrl: sanitizeText(
          patch.appsScriptUrl ?? settingsRef.current.appsScriptUrl ?? '',
          BLUEPRINT_LIMITS.APPS_SCRIPT_URL_MAX,
        ),
      };

      setSettingsState(merged);
      writeLocalJson(STORAGE_KEYS.settings, merged);

      if (uid && cloudReady) {
        const path = `libraries/${uid}`;
        try {
          await updateDoc(doc(db, 'libraries', uid), {
            maxSeats: merged.maxSeats,
            pricingMode: merged.pricingMode,
            priceAmount: merged.priceAmount,
            currency: merged.currency,
            universities: merged.universities,
            pinHash: merged.pinHash,
            appsScriptUrl: merged.appsScriptUrl ?? '',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [uid, cloudReady],
  );

  const checkInStudent = useCallback(
    async (input: {
      studentName: string;
      university: string;
      seatNumber?: string;
      phone?: string;
    }): Promise<StudentSession> => {
      const nowDate = new Date();
      const now = nowDate.getTime();
      const liveDayKey = getTodayDayKey(nowDate);
      const cleanName = sanitizeText(input.studentName, BLUEPRINT_LIMITS.STUDENT_NAME_MAX);
      const cleanUni = sanitizeText(input.university, BLUEPRINT_LIMITS.UNIVERSITY_MAX);
      const cleanSeat = sanitizeText(input.seatNumber || '', BLUEPRINT_LIMITS.SEAT_MAX);
      const cleanPhone = sanitizeText(input.phone || '', BLUEPRINT_LIMITS.PHONE_MAX);

      const newSession: StudentSession = {
        id: generateSessionId(),
        studentName: cleanName,
        university: cleanUni,
        seatNumber: cleanSeat,
        phone: cleanPhone,
        checkInTime: now,
        checkOutTime: 0,
        status: 'active',
        paymentMethod: 'none',
        bankakRef: '',
        amountPaid: 0,
        isSample: false,
        dayKey: liveDayKey,
      };

      setSessionsState((prev) => {
        const next = [newSession, ...prev];
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      // Automatically save/update student in persistent returning directory
      const { next: nextDirectory, entry: directoryEntry } = upsertStudentDirectory(
        directoryRef.current,
        {
          studentName: cleanName,
          university: cleanUni,
          phone: cleanPhone,
        },
        now,
      );
      setStudentDirectoryState(nextDirectory);
      writeLocalJson(STORAGE_KEYS.directory, nextDirectory);

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${newSession.id}`;
        try {
          await setDoc(doc(db, 'libraries', uid, 'sessions', newSession.id), {
            ...buildSessionPayload(uid, newSession),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }

        const studentPath = `libraries/${uid}/students/${directoryEntry.id}`;
        try {
          await setDoc(doc(db, 'libraries', uid, 'students', directoryEntry.id), {
            ...buildDirectoryPayload(uid, directoryEntry),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, studentPath);
        }
      }

      return newSession;
    },
    [uid, cloudReady],
  );

  const checkoutStudent = useCallback(
    async (
      sessionId: string,
      payment: { amountPaid: number; paymentMethod: Exclude<PaymentMethod, 'none'>; bankakRef: string },
    ) => {
      const checkOutTime = Date.now();
      const cleanAmount = Math.min(BLUEPRINT_LIMITS.MAX_AMOUNT, Math.max(0, Math.round(payment.amountPaid)));
      const cleanRef =
        payment.paymentMethod === 'bankak' || payment.paymentMethod === 'bban'
          ? sanitizeText(payment.bankakRef, BLUEPRINT_LIMITS.BANKAK_REF_MAX)
          : '';

      setSessionsState((prev) => {
        const next = prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'completed' as const,
                checkOutTime,
                paymentMethod: payment.paymentMethod,
                bankakRef: cleanRef,
                amountPaid: cleanAmount,
              }
            : s,
        );
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${sessionId}`;
        try {
          await updateDoc(doc(db, 'libraries', uid, 'sessions', sessionId), {
            status: 'completed',
            checkOutTime,
            paymentMethod: payment.paymentMethod,
            bankakRef: cleanRef,
            amountPaid: cleanAmount,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [uid, cloudReady],
  );

  const editCompletedPayment = useCallback(
    async (
      sessionId: string,
      payment: { amountPaid: number; paymentMethod: Exclude<PaymentMethod, 'none'>; bankakRef: string },
    ) => {
      const cleanAmount = Math.min(BLUEPRINT_LIMITS.MAX_AMOUNT, Math.max(0, Math.round(payment.amountPaid)));
      const cleanRef =
        payment.paymentMethod === 'bankak' || payment.paymentMethod === 'bban'
          ? sanitizeText(payment.bankakRef, BLUEPRINT_LIMITS.BANKAK_REF_MAX)
          : '';

      setSessionsState((prev) => {
        const next = prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                paymentMethod: payment.paymentMethod,
                bankakRef: cleanRef,
                amountPaid: cleanAmount,
              }
            : s,
        );
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${sessionId}`;
        try {
          await updateDoc(doc(db, 'libraries', uid, 'sessions', sessionId), {
            paymentMethod: payment.paymentMethod,
            bankakRef: cleanRef,
            amountPaid: cleanAmount,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [uid, cloudReady],
  );

  const undoCheckout = useCallback(
    async (sessionId: string) => {
      setSessionsState((prev) => {
        const next = prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'active' as const,
                checkOutTime: 0,
                paymentMethod: 'none' as const,
                bankakRef: '',
                amountPaid: 0,
              }
            : s,
        );
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${sessionId}`;
        try {
          await updateDoc(doc(db, 'libraries', uid, 'sessions', sessionId), {
            status: 'active',
            checkOutTime: 0,
            paymentMethod: 'none',
            bankakRef: '',
            amountPaid: 0,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [uid, cloudReady],
  );

  const editActiveStudent = useCallback(
    async (
      sessionId: string,
      updates: { studentName: string; university: string; phone: string },
    ) => {
      const cleanName = sanitizeText(updates.studentName, BLUEPRINT_LIMITS.STUDENT_NAME_MAX);
      const cleanUni = sanitizeText(updates.university, BLUEPRINT_LIMITS.UNIVERSITY_MAX);
      const cleanPhone = sanitizeText(updates.phone, BLUEPRINT_LIMITS.PHONE_MAX);

      setSessionsState((prev) => {
        const next = prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                studentName: cleanName,
                university: cleanUni,
                phone: cleanPhone,
              }
            : s,
        );
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${sessionId}`;
        try {
          await updateDoc(doc(db, 'libraries', uid, 'sessions', sessionId), {
            studentName: cleanName,
            university: cleanUni,
            phone: cleanPhone,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }

      void postToAppsScript(settingsRef.current.appsScriptUrl, {
        action: 'edit',
        id: sessionId,
        name: cleanName,
        university: cleanUni,
        phone: cleanPhone,
      });
    },
    [uid, cloudReady],
  );

  const deleteActiveStudent = useCallback(
    async (sessionId: string) => {
      setSessionsState((prev) => {
        const next = prev.filter((s) => s.id !== sessionId);
        writeLocalJson(STORAGE_KEYS.sessions, next);
        return next;
      });

      if (uid && cloudReady) {
        const path = `libraries/${uid}/sessions/${sessionId}`;
        try {
          await deleteDoc(doc(db, 'libraries', uid, 'sessions', sessionId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }

      void postToAppsScript(settingsRef.current.appsScriptUrl, {
        action: 'delete',
        id: sessionId,
      });
    },
    [uid, cloudReady],
  );

  const clearSampleData = useCallback(async () => {
    const sampleIds = sessionsRef.current.filter((s) => s.isSample).map((s) => s.id);
    setSessionsState((prev) => {
      const next = prev.filter((s) => !s.isSample);
      writeLocalJson(STORAGE_KEYS.sessions, next);
      return next;
    });

    if (uid && cloudReady && sampleIds.length > 0) {
      for (const id of sampleIds) {
        const path = `libraries/${uid}/sessions/${id}`;
        try {
          await deleteDoc(doc(db, 'libraries', uid, 'sessions', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      }
    }
  }, [uid, cloudReady]);

  const reloadSampleData = useCallback(async () => {
    const freshSamples = createSampleSessions();
    setSessionsState((prev) => {
      const nonSample = prev.filter((s) => !s.isSample);
      const next = [...freshSamples, ...nonSample];
      writeLocalJson(STORAGE_KEYS.sessions, next);
      return next;
    });

    if (uid && cloudReady) {
      const batch = writeBatch(db);
      for (const s of freshSamples) {
        batch.set(doc(db, 'libraries', uid, 'sessions', s.id), {
          ...buildSessionPayload(uid, s),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `libraries/${uid}/sessions`);
      }
    }
  }, [uid, cloudReady]);

  const closeDay = useCallback(async () => {
    const completed = sessionsRef.current.filter((s) => s.status === 'completed');
    const summary = calculateCashboxSummary(completed);
    const nowDate = new Date();
    const dayKey = getTodayDayKey(nowDate);
    const archiveId = generateArchiveId(dayKey);

    const newArchive: DailyArchive = {
      id: archiveId,
      dayKey,
      totalCash: summary.totalCash,
      totalBankak: summary.totalBankak,
      totalBban: summary.totalBban,
      grandTotal: summary.grandTotal,
      totalStudents: summary.totalStudents,
      currency: settingsRef.current.currency,
      closedAt: nowDate.getTime(),
    };

    if (completed.length > 0) {
      setArchivesState((prev) => {
        const next = [newArchive, ...prev].slice(0, 30);
        writeLocalJson(STORAGE_KEYS.archives, next);
        return next;
      });
    }

    setSessionsState((prev) => {
      const activeOnly = prev.filter((s) => s.status === 'active');
      writeLocalJson(STORAGE_KEYS.sessions, activeOnly);
      return activeOnly;
    });

    if (uid && cloudReady) {
      if (completed.length > 0) {
        const archivePath = `libraries/${uid}/archives/${archiveId}`;
        try {
          await setDoc(doc(db, 'libraries', uid, 'archives', archiveId), {
            ownerId: uid,
            dayKey: newArchive.dayKey,
            totalCash: newArchive.totalCash,
            totalBankak: newArchive.totalBankak,
            totalBban: newArchive.totalBban ?? 0,
            grandTotal: newArchive.grandTotal,
            totalStudents: newArchive.totalStudents,
            currency: newArchive.currency,
            closedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, archivePath);
        }

        const batch = writeBatch(db);
        for (const s of completed) {
          batch.delete(doc(db, 'libraries', uid, 'sessions', s.id));
        }
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `libraries/${uid}/sessions`);
        }
      }
    }
  }, [uid, cloudReady]);

  const clearStudentDirectory = useCallback(async () => {
    const existingIds = directoryRef.current.map((s) => s.id);
    setStudentDirectoryState([]);
    writeLocalJson(STORAGE_KEYS.directory, []);

    if (uid && cloudReady && existingIds.length > 0) {
      const chunkSize = 400;
      for (let i = 0; i < existingIds.length; i += chunkSize) {
        const chunk = existingIds.slice(i, i + chunkSize);
        const batch = writeBatch(db);
        for (const id of chunk) {
          batch.delete(doc(db, 'libraries', uid, 'students', id));
        }
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `libraries/${uid}/students`);
        }
      }
    }
  }, [uid, cloudReady]);

  return {
    settings,
    sessions,
    archives,
    studentDirectory,
    lang,
    theme,
    user,
    cloudReady,
    authBusy,
    cloudError,
    setLang,
    toggleLang,
    toggleTheme,
    connectCloud,
    disconnectCloud,
    updateSettings,
    checkInStudent,
    checkoutStudent,
    editActiveStudent,
    deleteActiveStudent,
    editCompletedPayment,
    undoCheckout,
    clearSampleData,
    reloadSampleData,
    closeDay,
    clearStudentDirectory,
  };
}
