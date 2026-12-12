import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectoryFromSessions,
  calculateCashboxSummary,
  calculateFee,
  createSampleSessions,
  DEFAULT_SETTINGS,
  formatDayKeyDisplay,
  formatDisplayDate,
  formatDuration,
  formatMoney,
  generateCsvContent,
  generateWhatsAppReport,
  getCapacityStatus,
  getCsvFilename,
  getTodayDayKey,
  hasActiveDuplicateName,
  hashPin,
  isValidAppsScriptUrl,
  isValidPinFormat,
  searchStudentDirectory,
  upsertStudentDirectory,
  validateCheckInInput,
  verifyPin,
} from './libraryLogic';

test('getCapacityStatus transitions cleanly across available, busy, and full thresholds', () => {
  const low = getCapacityStatus(10, 50);
  assert.equal(low.level, 'available');
  assert.equal(low.percent, 20);
  assert.equal(low.isFull, false);
  assert.equal(low.availableSeats, 40);

  const boundary74 = getCapacityStatus(37, 50); // 74%
  assert.equal(boundary74.level, 'available');

  const boundary75 = getCapacityStatus(38, 50); // 76%
  assert.equal(boundary75.level, 'busy');

  const boundary94 = getCapacityStatus(47, 50); // 94%
  assert.equal(boundary94.level, 'busy');

  const over95 = getCapacityStatus(48, 50); // 96%
  assert.equal(over95.level, 'full');
  assert.equal(over95.isFull, false);

  const exactFull = getCapacityStatus(50, 50);
  assert.equal(exactFull.level, 'full');
  assert.equal(exactFull.isFull, true);
  assert.equal(exactFull.availableSeats, 0);
});

test('calculateFee handles both flat daily and hourly pricing rules accurately', () => {
  const start = 1_700_000_000_000;
  const twoHours15Min = start + (2 * 60 + 15) * 60 * 1000;

  assert.equal(
    calculateFee(start, twoHours15Min, { pricingMode: 'flat', priceAmount: 3000 }),
    3000,
  );

  // 2h 15m rounds up to 3 billable hours
  assert.equal(
    calculateFee(start, twoHours15Min, { pricingMode: 'hourly', priceAmount: 1000 }),
    3000,
  );

  // Under 1 hour still bills minimum 1 hour
  assert.equal(
    calculateFee(start, start + 10 * 60 * 1000, { pricingMode: 'hourly', priceAmount: 1200 }),
    1200,
  );
});

test('formatDuration and formatMoney output bilingual tabular strings', () => {
  const ms = (2 * 60 + 15) * 60 * 1000;
  assert.equal(formatDuration(ms, 'en'), '2h 15m');
  assert.equal(formatDuration(ms, 'ar'), '2 س 15 د');

  assert.equal(formatMoney(3500, 'SDG', 'en'), '3,500 SDG');
  assert.equal(formatMoney(3500, 'SDG', 'ar'), '3,500 ج.س');
});

test('calculateCashboxSummary aggregates Cash, Bankak, BBAN, Grand Total, and count', () => {
  const samples = createSampleSessions(1_700_000_000_000);
  const withBban = [
    ...samples,
    {
      ...samples[0],
      id: 'sample_done_bban',
      status: 'completed' as const,
      paymentMethod: 'bban' as const,
      bankakRef: 'BBN-77120',
      amountPaid: 2500,
      checkOutTime: 1_700_001_000_000,
    },
  ];
  const summary = calculateCashboxSummary(withBban);
  assert.equal(summary.totalCash, 3000);
  assert.equal(summary.totalBankak, 3500);
  assert.equal(summary.totalBban, 2500);
  assert.equal(summary.grandTotal, 9000);
  assert.equal(summary.totalStudents, 3);
  assert.equal(summary.cashCount, 1);
  assert.equal(summary.bankakCount, 1);
  assert.equal(summary.bbanCount, 1);
});

test('live date formatters, WhatsApp report, and CSV filename always use live Date without static strings', () => {
  const samples = createSampleSessions(1_700_000_000_000);
  const completed = samples.filter((s) => s.status === 'completed');
  const liveDate = new Date(2026, 11, 12, 10, 30, 0); // Dec 12, 2026 local

  assert.equal(getTodayDayKey(liveDate), '2026-12-12');
  assert.equal(getCsvFilename(liveDate), 'al-noor-cashbox-2026-12-12.csv');

  const enDateStr = formatDisplayDate(liveDate, 'en');
  assert.match(enDateStr, /2026/);
  assert.match(enDateStr, /12/);

  const arDateStr = formatDisplayDate(liveDate, 'ar');
  assert.match(arDateStr, /2026/);
  assert.match(arDateStr, /12/);

  assert.match(formatDayKeyDisplay('2026-12-12', 'en'), /2026/);
  assert.match(formatDayKeyDisplay('2026-12-12', 'ar'), /2026/);

  const enReport = generateWhatsAppReport(completed, 3, DEFAULT_SETTINGS, 'en', liveDate);
  assert.match(enReport, /Total Cash: 3,000 SDG/);
  assert.match(enReport, /Total Bankak: 3,500 SDG/);
  assert.match(enReport, /Grand Total: 6,500 SDG/);
  assert.match(enReport, /BNK-492018/);
  assert.ok(enReport.includes(enDateStr), 'English WhatsApp report should include formatted live date');

  const arReport = generateWhatsAppReport(completed, 3, DEFAULT_SETTINGS, 'ar', liveDate);
  assert.match(arReport, /مكتبة النور/);
  assert.match(arReport, /3,500 ج\.س/);
  assert.match(arReport, /BNK-492018/);
  assert.ok(arReport.includes(arDateStr), 'Arabic WhatsApp report should include formatted live date');

  const csv = generateCsvContent(completed, DEFAULT_SETTINGS, 'en');
  assert.ok(csv.startsWith('\uFEFF'), 'CSV should begin with UTF-8 BOM for Excel Arabic support');
  assert.match(csv, /BNK-492018/);
  assert.match(csv, /Mustafa Hassan/);
});

test('PIN validation, hashing, and check-in input validation reject bad inputs', () => {
  assert.equal(isValidPinFormat('1234'), true);
  assert.equal(isValidPinFormat('123'), false);
  assert.equal(isValidPinFormat('abcd'), false);

  const hash = hashPin('2468');
  assert.ok(hash.length > 0);
  assert.equal(verifyPin('2468', hash), true);
  assert.equal(verifyPin('9999', hash), false);
  assert.equal(verifyPin('', ''), true);

  assert.deepEqual(validateCheckInInput({ studentName: '', university: 'UMST' }), {
    valid: false,
    error: 'name_required',
  });
  assert.deepEqual(validateCheckInInput({ studentName: 'Ali', university: '   ' }), {
    valid: false,
    error: 'university_required',
  });
  assert.deepEqual(validateCheckInInput({ studentName: 'Ali', university: 'UMST' }), {
    valid: true,
  });
});

test('returning student directory deduplicates, preserves saved phones, and searches EN & AR smoothly', () => {
  let directory = buildDirectoryFromSessions(createSampleSessions(1_700_000_000_000));
  assert.equal(directory.length, 5);

  // Re-checking in an existing English student with different casing & empty phone updates lastVisitAt without duplicate or wiping phone
  const updatedEn = upsertStudentDirectory(
    directory,
    { studentName: 'ahmed al-amin', university: 'University of Khartoum', phone: '' },
    1_700_005_000_000,
  );
  directory = updatedEn.next;
  assert.equal(directory.length, 5);
  assert.equal(updatedEn.entry.phone, '0912345678');
  assert.equal(updatedEn.entry.visitCount, 2);

  // Adding a new Arabic student with hamza, then re-checking in without hamza deduplicates cleanly
  const addedAr = upsertStudentDirectory(
    directory,
    { studentName: 'أحمد الطيب', university: 'UMST', phone: '0911002233' },
    1_700_006_000_000,
  );
  directory = addedAr.next;
  assert.equal(directory.length, 6);

  const updatedAr = upsertStudentDirectory(
    directory,
    { studentName: 'احمد الطيب', university: 'UMST', phone: '' },
    1_700_007_000_000,
  );
  directory = updatedAr.next;
  assert.equal(directory.length, 6);
  assert.equal(updatedAr.entry.phone, '0911002233');
  assert.equal(updatedAr.entry.visitCount, 2);

  // Search works after 1-2 characters in both English and Arabic (including Arabic alef/teh-marbuta normalization)
  const enMatches = searchStudentDirectory(directory, 'Ah');
  assert.equal(enMatches.length, 1);
  assert.equal(enMatches[0].university, 'University of Khartoum');

  const arMatches = searchStudentDirectory(directory, 'ساره');
  assert.equal(arMatches.length, 1);
  assert.equal(arMatches[0].studentName, 'سارة محمد عثمان');

  const arHamzaMatches = searchStudentDirectory(directory, 'أح');
  assert.equal(arHamzaMatches.length, 1);
  assert.equal(arHamzaMatches[0].phone, '0911002233');
});

test('hasActiveDuplicateName detects active duplicates in EN/AR and ignores checked-out students', () => {
  const samples = createSampleSessions(1_700_000_000_000);

  // Active student matches regardless of case or extra spaces
  assert.equal(hasActiveDuplicateName(samples, 'ahmed al-amin'), true);
  assert.equal(hasActiveDuplicateName(samples, '  Ahmed   Al-Amin  '), true);

  // Active Arabic student matches with teh-marbuta / heh normalization
  assert.equal(hasActiveDuplicateName(samples, 'ساره محمد عثمان'), true);

  // Checked-out completed student does NOT trigger duplicate warning
  assert.equal(hasActiveDuplicateName(samples, 'Mustafa Hassan'), false);

  // Unrelated or partial name does NOT trigger duplicate warning
  assert.equal(hasActiveDuplicateName(samples, 'Ahmed'), false);
  assert.equal(hasActiveDuplicateName(samples, '   '), false);
});

test('isValidAppsScriptUrl accepts http(s) URLs and rejects invalid values', () => {
  assert.equal(isValidAppsScriptUrl('https://script.google.com/macros/s/abc123/exec'), true);
  assert.equal(isValidAppsScriptUrl(''), false);
  assert.equal(isValidAppsScriptUrl('not-a-url'), false);
  assert.equal(isValidAppsScriptUrl('javascript:alert(1)'), false);
});


