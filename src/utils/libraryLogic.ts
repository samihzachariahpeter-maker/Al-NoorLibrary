import type {
  CapacityStatus,
  CashboxSummary,
  DirectoryStudent,
  Language,
  LibrarySettings,
  PaymentMethod,
  StudentSession,
} from '../types';

export const BLUEPRINT_LIMITS = {
  STUDENT_NAME_MAX: 120,
  UNIVERSITY_MAX: 120,
  SEAT_MAX: 24,
  PHONE_MAX: 32,
  BANKAK_REF_MAX: 64,
  CURRENCY_MAX: 16,
  UNIVERSITIES_MAX_COUNT: 20,
  MAX_SEATS_MIN: 1,
  MAX_SEATS_MAX: 2000,
  MAX_AMOUNT: 10000000,
  APPS_SCRIPT_URL_MAX: 512,
  ID_PATTERN: /^[a-zA-Z0-9_-]{1,128}$/,
} as const;

export const DEFAULT_UNIVERSITIES: string[] = [
  'University of Khartoum',
  'SUST (Sudan University)',
  'UMST',
  'Omdurman Islamic Univ.',
  'Al-Neelain University',
  'Ahfad University',
];

export function getTodayDayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(date: Date, lang: Language): string {
  try {
    if (lang === 'ar') {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date);
    }
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return getTodayDayKey(date);
  }
}

export function formatDayKeyDisplay(dayKey: string, lang: Language): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey);
  if (!match) return dayKey;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const localDate = new Date(year, month - 1, day);
  if (Number.isNaN(localDate.getTime())) return dayKey;
  try {
    if (lang === 'ar') {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(localDate);
    }
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(localDate);
  } catch {
    return dayKey;
  }
}

export function getCsvFilename(date: Date = new Date()): string {
  return `al-noor-cashbox-${getTodayDayKey(date)}.csv`;
}

export const DEFAULT_SETTINGS: LibrarySettings = {
  maxSeats: 50,
  pricingMode: 'flat',
  priceAmount: 3000,
  currency: 'SDG',
  universities: [...DEFAULT_UNIVERSITIES],
  pinHash: '',
  appsScriptUrl: '',
};

export function createSampleSessions(now: number = Date.now()): StudentSession[] {
  const dayKey = getTodayDayKey(new Date(now));
  const min = 60 * 1000;
  return [
    {
      id: 'sample_active_1',
      studentName: 'Ahmed Al-Amin',
      university: 'University of Khartoum',
      seatNumber: 'A-04',
      phone: '0912345678',
      checkInTime: now - 145 * min,
      checkOutTime: 0,
      status: 'active',
      paymentMethod: 'none',
      bankakRef: '',
      amountPaid: 0,
      isSample: true,
      dayKey,
    },
    {
      id: 'sample_active_2',
      studentName: 'سارة محمد عثمان',
      university: 'SUST (Sudan University)',
      seatNumber: 'B-11',
      phone: '',
      checkInTime: now - 82 * min,
      checkOutTime: 0,
      status: 'active',
      paymentMethod: 'none',
      bankakRef: '',
      amountPaid: 0,
      isSample: true,
      dayKey,
    },
    {
      id: 'sample_active_3',
      studentName: 'Youssef Babiker',
      university: 'UMST',
      seatNumber: 'C-02',
      phone: '0998765432',
      checkInTime: now - 35 * min,
      checkOutTime: 0,
      status: 'active',
      paymentMethod: 'none',
      bankakRef: '',
      amountPaid: 0,
      isSample: true,
      dayKey,
    },
    {
      id: 'sample_done_1',
      studentName: 'نور الهدى إبراهيم',
      university: 'Al-Neelain University',
      seatNumber: 'A-09',
      phone: '',
      checkInTime: now - 260 * min,
      checkOutTime: now - 40 * min,
      status: 'completed',
      paymentMethod: 'bankak',
      bankakRef: 'BNK-492018',
      amountPaid: 3500,
      isSample: true,
      dayKey,
    },
    {
      id: 'sample_done_2',
      studentName: 'Mustafa Hassan',
      university: 'University of Khartoum',
      seatNumber: 'B-03',
      phone: '',
      checkInTime: now - 210 * min,
      checkOutTime: now - 15 * min,
      status: 'completed',
      paymentMethod: 'cash',
      bankakRef: '',
      amountPaid: 3000,
      isSample: true,
      dayKey,
    },
  ];
}

export function generateSessionId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `sess_${Date.now()}_${randomPart}`;
}

export function generateArchiveId(dayKey: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `arch_${dayKey.replace(/-/g, '')}_${randomPart}`;
}

export function getCapacityStatus(occupied: number, maxSeats: number): CapacityStatus {
  const safeMax = Math.max(1, Math.floor(maxSeats));
  const safeOccupied = Math.max(0, Math.floor(occupied));
  const rawPercent = (safeOccupied / safeMax) * 100;
  const percent = Math.min(100, Math.round(rawPercent));
  const isFull = safeOccupied >= safeMax;

  let level: CapacityStatus['level'] = 'available';
  if (isFull || rawPercent > 95) {
    level = 'full';
  } else if (rawPercent >= 75) {
    level = 'busy';
  }

  return {
    occupied: safeOccupied,
    maxSeats: safeMax,
    percent,
    level,
    isFull,
    availableSeats: Math.max(0, safeMax - safeOccupied),
  };
}

export function calculateFee(
  checkInTime: number,
  endTime: number,
  settings: Pick<LibrarySettings, 'pricingMode' | 'priceAmount'>,
): number {
  const rate = Math.max(0, Number.isFinite(settings.priceAmount) ? settings.priceAmount : 0);
  if (settings.pricingMode === 'flat') {
    return Math.round(rate);
  }
  const elapsedMs = Math.max(0, endTime - checkInTime);
  const billableHours = Math.max(1, Math.ceil(elapsedMs / (60 * 60 * 1000)));
  return Math.round(billableHours * rate);
}

export function formatDuration(ms: number, lang: Language): string {
  const safeMs = Math.max(0, ms);
  const totalMinutes = Math.floor(safeMs / (60 * 1000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (lang === 'ar') {
    if (hours === 0) return `${minutes} د`;
    if (minutes === 0) return `${hours} س`;
    return `${hours} س ${minutes} د`;
  }

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatTimeClock(timestamp: number, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatMoney(amount: number, currency: string, lang: Language): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('en-US').format(safeAmount);
  const displayCurrency = currency === 'SDG' && lang === 'ar' ? 'ج.س' : currency;
  return `${formatted} ${displayCurrency}`;
}

export function calculateCashboxSummary(completedSessions: StudentSession[]): CashboxSummary {
  let totalCash = 0;
  let totalBankak = 0;
  let totalBban = 0;
  let cashCount = 0;
  let bankakCount = 0;
  let bbanCount = 0;

  for (const session of completedSessions) {
    if (session.status !== 'completed') continue;
    const paid = Number.isFinite(session.amountPaid) ? Math.max(0, session.amountPaid) : 0;
    if (session.paymentMethod === 'cash') {
      totalCash += paid;
      cashCount += 1;
    } else if (session.paymentMethod === 'bankak') {
      totalBankak += paid;
      bankakCount += 1;
    } else if (session.paymentMethod === 'bban') {
      totalBban += paid;
      bbanCount += 1;
    }
  }

  return {
    totalCash,
    totalBankak,
    totalBban,
    grandTotal: totalCash + totalBankak + totalBban,
    totalStudents: cashCount + bankakCount + bbanCount,
    cashCount,
    bankakCount,
    bbanCount,
  };
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function validateCheckInInput(input: {
  studentName: string;
  university: string;
  seatNumber?: string;
  phone?: string;
}): { valid: boolean; error?: 'name_required' | 'university_required' } {
  if (!input.studentName.trim()) {
    return { valid: false, error: 'name_required' };
  }
  if (!input.university.trim()) {
    return { valid: false, error: 'university_required' };
  }
  return { valid: true };
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function hashPin(pin: string): string {
  if (!isValidPinFormat(pin)) return '';
  let hash = 2166136261;
  const salted = `alnoor_pin_v1:${pin}`;
  for (let i = 0; i < salted.length; i += 1) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `p1_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function verifyPin(pin: string, pinHash: string): boolean {
  if (!pinHash) return true;
  if (!isValidPinFormat(pin)) return false;
  return hashPin(pin) === pinHash;
}

export function generateWhatsAppReport(
  completedSessions: StudentSession[],
  activeCount: number,
  settings: LibrarySettings,
  lang: Language,
  date: Date = new Date(),
): string {
  const summary = calculateCashboxSummary(completedSessions);
  const dayStr = formatDisplayDate(date, lang);
  const fmt = (n: number) => formatMoney(n, settings.currency, lang);

  if (lang === 'ar') {
    const transferRefs = completedSessions
      .filter((s) => s.status === 'completed' && (s.paymentMethod === 'bankak' || s.paymentMethod === 'bban'))
      .map((s, idx) => {
        const tag = s.paymentMethod === 'bban' ? 'بيبان' : 'بنكك';
        return `${idx + 1}. ${s.studentName} [${tag}] — ${fmt(s.amountPaid)}${s.bankakRef ? ` (رقم العملية: ${s.bankakRef})` : ''}`;
      });

    const lines = [
      `📊 *تقرير صندوق مكتبة النور اليومي*`,
      `📅 التاريخ: ${dayStr}`,
      `────────────────────`,
      `💵 إجمالي الكاش: ${fmt(summary.totalCash)} (${summary.cashCount} طالب)`,
      `🏦 إجمالي بنكك: ${fmt(summary.totalBankak)} (${summary.bankakCount} طالب)`,
      `💳 إجمالي بيبان: ${fmt(summary.totalBban)} (${summary.bbanCount} طالب)`,
      `💰 *الإجمالي الكلي: ${fmt(summary.grandTotal)}*`,
      `────────────────────`,
      `🎓 إجمالي المغادرين (المدفوع): ${summary.totalStudents}`,
      `🪑 الموجودون حالياً: ${activeCount} / ${settings.maxSeats}`,
    ];

    if (transferRefs.length > 0) {
      lines.push(`────────────────────`, `🧾 التحويلات البنكية (بنكك / بيبان):`, ...transferRefs);
    }

    return lines.join('\n');
  }

  const transferRefs = completedSessions
    .filter((s) => s.status === 'completed' && (s.paymentMethod === 'bankak' || s.paymentMethod === 'bban'))
    .map((s, idx) => {
      const tag = s.paymentMethod === 'bban' ? 'BBAN' : 'Bankak';
      return `${idx + 1}. ${s.studentName} [${tag}] — ${fmt(s.amountPaid)}${s.bankakRef ? ` (Ref: ${s.bankakRef})` : ''}`;
    });

  const lines = [
    `📊 *Al-Noor Study Library — Daily Cashbox Report*`,
    `📅 Date: ${dayStr}`,
    `────────────────────`,
    `💵 Total Cash: ${fmt(summary.totalCash)} (${summary.cashCount} students)`,
    `🏦 Total Bankak: ${fmt(summary.totalBankak)} (${summary.bankakCount} students)`,
    `💳 Total BBAN: ${fmt(summary.totalBban)} (${summary.bbanCount} students)`,
    `💰 *Grand Total: ${fmt(summary.grandTotal)}*`,
    `────────────────────`,
    `🎓 Total Checked Out: ${summary.totalStudents}`,
    `🪑 Currently Inside: ${activeCount} / ${settings.maxSeats}`,
  ];

  if (transferRefs.length > 0) {
    lines.push(`────────────────────`, `🧾 Bank Transfers (Bankak / BBAN):`, ...transferRefs);
  }

  return lines.join('\n');
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvContent(
  completedSessions: StudentSession[],
  settings: LibrarySettings,
  lang: Language,
): string {
  const headers =
    lang === 'ar'
      ? ['اسم الطالب', 'الجامعة', 'المقعد', 'وقت الدخول', 'وقت الخروج', 'المدة', 'طريقة الدفع', 'رقم العملية', `المبلغ (${settings.currency})`]
      : ['Student Name', 'University', 'Seat', 'Check-In', 'Check-Out', 'Duration', 'Payment Method', 'Transaction Ref', `Amount (${settings.currency})`];

  const rows = completedSessions
    .filter((s) => s.status === 'completed')
    .map((s) => {
      const duration = formatDuration(Math.max(0, s.checkOutTime - s.checkInTime), lang);
      const methodLabel =
        s.paymentMethod === 'cash'
          ? lang === 'ar'
            ? 'كاش'
            : 'Cash'
          : s.paymentMethod === 'bankak'
            ? lang === 'ar'
              ? 'بنكك'
              : 'Bankak'
            : s.paymentMethod === 'bban'
              ? lang === 'ar'
                ? 'بيبان'
                : 'BBAN'
              : '-';

      return [
        s.studentName,
        s.university,
        s.seatNumber || '-',
        formatTimeClock(s.checkInTime, lang),
        formatTimeClock(s.checkOutTime, lang),
        duration,
        methodLabel,
        s.bankakRef || '-',
        s.amountPaid,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

  // Prepend UTF-8 BOM so Excel opens Arabic characters cleanly
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function buildSessionPayload(
  ownerId: string,
  session: StudentSession,
): Omit<StudentSession, 'id'> & { ownerId: string } {
  const status = session.status === 'completed' ? 'completed' : 'active';
  const paymentMethod: PaymentMethod =
    status === 'active'
      ? 'none'
      : session.paymentMethod === 'bankak' || session.paymentMethod === 'bban'
        ? session.paymentMethod
        : 'cash';

  return {
    ownerId,
    studentName: sanitizeText(session.studentName, BLUEPRINT_LIMITS.STUDENT_NAME_MAX),
    university: sanitizeText(session.university, BLUEPRINT_LIMITS.UNIVERSITY_MAX),
    seatNumber: sanitizeText(session.seatNumber || '', BLUEPRINT_LIMITS.SEAT_MAX),
    phone: sanitizeText(session.phone || '', BLUEPRINT_LIMITS.PHONE_MAX),
    checkInTime: Math.max(1, Math.floor(session.checkInTime)),
    checkOutTime: status === 'completed' ? Math.max(1, Math.floor(session.checkOutTime)) : 0,
    status,
    paymentMethod,
    bankakRef:
      status === 'completed' && (paymentMethod === 'bankak' || paymentMethod === 'bban')
        ? sanitizeText(session.bankakRef || '', BLUEPRINT_LIMITS.BANKAK_REF_MAX)
        : '',
    amountPaid:
      status === 'completed'
        ? Math.min(BLUEPRINT_LIMITS.MAX_AMOUNT, Math.max(0, Math.round(session.amountPaid)))
        : 0,
    isSample: Boolean(session.isSample),
    dayKey: session.dayKey || getTodayDayKey(new Date(session.checkInTime || Date.now())),
  };
}

export const MAX_DIRECTORY_ENTRIES = 2000;

export function normalizeStudentKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export function buildDirectoryStudentId(studentName: string): string {
  const normalized = normalizeStudentKey(studentName);
  let hash1 = 2166136261;
  let hash2 = 5381;
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    hash1 ^= code;
    hash1 = Math.imul(hash1, 16777619);
    hash2 = Math.imul(hash2, 33) ^ code;
  }
  const part1 = (hash1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (hash2 >>> 0).toString(16).padStart(8, '0');
  return `stu_${part1}${part2}`;
}

export function upsertStudentDirectory(
  directory: DirectoryStudent[],
  input: { studentName: string; university: string; phone?: string },
  visitedAt: number = Date.now(),
): { next: DirectoryStudent[]; entry: DirectoryStudent } {
  const cleanName = sanitizeText(input.studentName, BLUEPRINT_LIMITS.STUDENT_NAME_MAX);
  const cleanUni = sanitizeText(input.university, BLUEPRINT_LIMITS.UNIVERSITY_MAX);
  const cleanPhone = sanitizeText(input.phone || '', BLUEPRINT_LIMITS.PHONE_MAX);
  const targetKey = normalizeStudentKey(cleanName);
  const id = buildDirectoryStudentId(cleanName);

  const existingIndex = directory.findIndex(
    (item) => normalizeStudentKey(item.studentName) === targetKey,
  );

  let entry: DirectoryStudent;
  let next: DirectoryStudent[];

  if (existingIndex >= 0) {
    const existing = directory[existingIndex];
    entry = {
      id: existing.id || id,
      studentName: cleanName || existing.studentName,
      university: cleanUni || existing.university,
      phone: cleanPhone || existing.phone || '',
      lastVisitAt: Math.max(existing.lastVisitAt, visitedAt),
      visitCount: Math.max(1, existing.visitCount) + 1,
    };
    next = [...directory.slice(0, existingIndex), ...directory.slice(existingIndex + 1)];
    next.unshift(entry);
  } else {
    entry = {
      id,
      studentName: cleanName,
      university: cleanUni,
      phone: cleanPhone,
      lastVisitAt: visitedAt,
      visitCount: 1,
    };
    next = [entry, ...directory];
  }

  next.sort((a, b) => b.lastVisitAt - a.lastVisitAt);
  if (next.length > MAX_DIRECTORY_ENTRIES) {
    next = next.slice(0, MAX_DIRECTORY_ENTRIES);
  }

  return { next, entry };
}

export function buildDirectoryFromSessions(sessions: StudentSession[]): DirectoryStudent[] {
  let directory: DirectoryStudent[] = [];
  const chronological = [...sessions].sort((a, b) => a.checkInTime - b.checkInTime);
  for (const s of chronological) {
    if (!s.studentName.trim() || !s.university.trim()) continue;
    directory = upsertStudentDirectory(
      directory,
      { studentName: s.studentName, university: s.university, phone: s.phone },
      s.checkInTime,
    ).next;
  }
  return directory;
}

export function searchStudentDirectory(
  directory: DirectoryStudent[],
  query: string,
  limitCount: number = 6,
): DirectoryStudent[] {
  const normalizedQuery = normalizeStudentKey(query);
  if (!normalizedQuery) return [];

  const scored: { student: DirectoryStudent; rank: number }[] = [];

  for (const student of directory) {
    const normName = normalizeStudentKey(student.studentName);
    if (!normName.includes(normalizedQuery)) continue;

    let rank = 2;
    if (normName.startsWith(normalizedQuery)) {
      rank = 0;
    } else if (normName.split(' ').some((word) => word.startsWith(normalizedQuery))) {
      rank = 1;
    }

    scored.push({ student, rank });
  }

  scored.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    return b.student.lastVisitAt - a.student.lastVisitAt;
  });

  return scored.slice(0, limitCount).map((item) => item.student);
}

export function buildDirectoryPayload(
  ownerId: string,
  entry: DirectoryStudent,
): Omit<DirectoryStudent, 'id'> & { ownerId: string } {
  return {
    ownerId,
    studentName: sanitizeText(entry.studentName, BLUEPRINT_LIMITS.STUDENT_NAME_MAX),
    university: sanitizeText(entry.university, BLUEPRINT_LIMITS.UNIVERSITY_MAX),
    phone: sanitizeText(entry.phone || '', BLUEPRINT_LIMITS.PHONE_MAX),
    lastVisitAt: Math.max(1, Math.floor(entry.lastVisitAt)),
    visitCount: Math.max(1, Math.floor(entry.visitCount)),
  };
}

export function hasActiveDuplicateName(
  sessions: Pick<StudentSession, 'studentName' | 'status'>[],
  candidateName: string,
): boolean {
  const target = normalizeStudentKey(candidateName);
  if (!target) return false;
  return sessions.some(
    (s) => s.status === 'active' && normalizeStudentKey(s.studentName) === target,
  );
}

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export type AppsScriptSyncPayload =
  | {
      action: 'edit';
      id: string;
      name: string;
      university: string;
      phone: string;
    }
  | {
      action: 'delete';
      id: string;
    };

export async function postToAppsScript(
  appsScriptUrl: string | undefined,
  payload: AppsScriptSyncPayload,
): Promise<boolean> {
  if (!appsScriptUrl || !isValidAppsScriptUrl(appsScriptUrl)) return false;
  try {
    await fetch(appsScriptUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}

