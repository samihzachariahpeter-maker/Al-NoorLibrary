import type { Language } from '../types';

export interface Translations {
  brandName: string;
  langToggle: string;
  themeToggleLight: string;
  themeToggleDark: string;
  tabs: {
    checkin: string;
    inside: string;
    cashbox: string;
    settings: string;
  };
  statusBar: {
    seatOccupancy: string;
    currentlyInside: string;
    checkedOutToday: string;
    available: string;
    fillingFast: string;
    full: string;
    seatsLeft: (count: number) => string;
  };
  checkIn: {
    title: string;
    subtitle: string;
    studentNameLabel: string;
    studentNamePlaceholder: string;
    universityLabel: string;
    otherUniversityLabel: string;
    otherUniversityPlaceholder: string;
    seatLabel: string;
    seatPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    optionalTag: string;
    submitButton: string;
    fullWarning: string;
    nameRequired: string;
    universityRequired: string;
    checkedInToast: (name: string) => string;
    qrCardTitle: string;
    qrCardDesc: string;
    qrButton: string;
    recentArrivals: string;
    noRecentArrivals: string;
    viewAllInside: string;
    returningSuggestionsLabel: string;
    returningBadge: string;
    duplicateTitle: string;
    duplicateMessage: string;
    duplicateCancel: string;
    duplicateAddAnyway: string;
  };
  qrModal: {
    title: string;
    subtitle: string;
    scanHint: string;
    openKioskButton: string;
    copyLinkButton: string;
    linkCopied: string;
    closeButton: string;
    kioskTitle: string;
    kioskSubtitle: string;
    kioskSubmit: string;
    kioskSuccessTitle: string;
    kioskSuccessDesc: (name: string) => string;
    kioskNextStudent: string;
    exitKiosk: string;
  };
  inside: {
    title: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    noMatches: string;
    goToCheckIn: string;
    checkedInAt: string;
    elapsed: string;
    estimatedFee: string;
    seatPrefix: string;
    checkoutButton: string;
    editButtonAria: (name: string) => string;
    deleteButtonAria: (name: string) => string;
    editModalTitle: string;
    saveChangesButton: string;
    editedToast: (name: string) => string;
    deleteDialogTitle: string;
    deleteDialogMessage: (name: string) => string;
    deleteConfirmButton: string;
    deletedToast: (name: string) => string;
    sampleTag: string;
    clearSampleBanner: string;
    clearSampleButton: string;
  };
  checkout: {
    title: string;
    editTitle: string;
    studentLabel: string;
    timeSpentLabel: string;
    amountDueLabel: string;
    amountHint: string;
    paymentMethodLabel: string;
    cash: string;
    bankak: string;
    bban: string;
    bankakRefLabel: string;
    bankakRefPlaceholder: string;
    bankakRefHint: string;
    confirmButton: string;
    saveChangesButton: string;
    cancelButton: string;
    paidToast: (name: string, amount: string) => string;
    updatedToast: string;
  };
  cashbox: {
    title: string;
    todayDateLabel: string;
    totalCash: string;
    totalBankak: string;
    totalBban: string;
    grandTotal: string;
    totalStudents: string;
    studentsUnit: string;
    copyWhatsapp: string;
    whatsappCopied: string;
    exportCsv: string;
    csvExported: string;
    closeDay: string;
    completedLogTitle: string;
    filterAll: string;
    filterCash: string;
    filterBankak: string;
    filterBban: string;
    emptyLogTitle: string;
    emptyLogDesc: string;
    colStudent: string;
    colDuration: string;
    colPayment: string;
    colAmount: string;
    colActions: string;
    refPrefix: string;
    editButton: string;
    undoButton: string;
    undoToast: (name: string) => string;
    closeDayTitle: string;
    closeDayDesc: (activeCount: number) => string;
    closeDayConfirm: string;
    closeDayDone: string;
    pastArchives: string;
  };
  settings: {
    title: string;
    lockedTitle: string;
    lockedDesc: string;
    unlockButton: string;
    capacityAndPricingTitle: string;
    capacityTitle: string;
    maxSeatsLabel: string;
    pricingTitle: string;
    pricingModeLabel: string;
    flatDaily: string;
    hourlyRate: string;
    priceAmountLabel: string;
    currencyLabel: string;
    hourlyNote: string;
    universitiesTitle: string;
    universitiesDesc: string;
    addUniversityPlaceholder: string;
    addButton: string;
    removeUniversityAria: (name: string) => string;
    securityTitle: string;
    pinEnabledLabel: string;
    pinDisabledLabel: string;
    newPinPlaceholder: string;
    setPinButton: string;
    removePinButton: string;
    pinHint: string;
    pinInvalid: string;
    pinSavedToast: string;
    pinRemovedToast: string;
    cloudTitle: string;
    cloudDesc: string;
    cloudSignIn: string;
    cloudSignOut: string;
    cloudSyncedAs: (email: string) => string;
    cloudLocalOnly: string;
    sampleTitle: string;
    clearSampleButton: string;
    reloadSampleButton: string;
    sampleClearedToast: string;
    sampleLoadedToast: string;
    directoryTitle: string;
    directoryDesc: string;
    savedStudentsLabel: (count: number) => string;
    clearDirectoryButton: string;
    clearDirectoryConfirm: string;
    directoryClearedToast: string;
    appsScriptTitle: string;
    appsScriptDesc: string;
    appsScriptPlaceholder: string;
    appsScriptSaveButton: string;
    appsScriptClearButton: string;
    appsScriptInvalid: string;
    appsScriptSavedToast: string;
    appsScriptClearedToast: string;
    savedToast: string;
  };
  pinModal: {
    title: string;
    desc: string;
    placeholder: string;
    wrongPin: string;
    confirm: string;
    cancel: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Al-Noor Study Library',
    langToggle: 'العربية',
    themeToggleLight: 'Switch to light mode',
    themeToggleDark: 'Switch to dark mode',
    tabs: {
      checkin: 'Fast Check-In',
      inside: 'Currently Inside',
      cashbox: 'Cashbox & History',
      settings: 'Settings',
    },
    statusBar: {
      seatOccupancy: 'Live Seats',
      currentlyInside: 'Currently Inside',
      checkedOutToday: 'Checked Out Today',
      available: 'Available',
      fillingFast: 'Filling Fast',
      full: 'Full',
      seatsLeft: (count) => (count === 1 ? '1 seat left' : `${count} seats left`),
    },
    checkIn: {
      title: 'Fast Student Check-In',
      subtitle: 'Record entry timestamp and assign a study seat in one tap.',
      studentNameLabel: 'Student Name',
      studentNamePlaceholder: 'e.g. Tariq Osman',
      universityLabel: 'University',
      otherUniversityLabel: 'Other University',
      otherUniversityPlaceholder: 'Type university or institute name...',
      seatLabel: 'Seat Number',
      seatPlaceholder: 'e.g. A-12',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g. 0912345678',
      optionalTag: 'Optional',
      submitButton: 'Check In',
      fullWarning: 'Study hall is at full capacity. You can still check in or increase max seats in Settings.',
      nameRequired: 'Please enter the student name.',
      universityRequired: 'Please select or enter a university.',
      checkedInToast: (name) => `${name} checked in`,
      qrCardTitle: 'Rush-Hour Student Self-Check-In',
      qrCardDesc: 'Let students scan a QR code or use kiosk mode to enter their name and university directly.',
      qrButton: 'Student QR Mode',
      recentArrivals: 'Recent Arrivals',
      noRecentArrivals: 'No students checked in yet.',
      viewAllInside: 'View all inside',
      returningSuggestionsLabel: 'Returning student suggestions',
      returningBadge: 'Returning',
      duplicateTitle: 'Student Already Checked In',
      duplicateMessage: 'This student is already checked in. Add anyway?',
      duplicateCancel: 'Cancel',
      duplicateAddAnyway: 'Add Anyway',
    },
    qrModal: {
      title: 'Student QR Self-Check-In',
      subtitle: 'Display this QR at the front desk or launch Kiosk View on a tablet.',
      scanHint: 'Scan with phone camera to open the student check-in form.',
      openKioskButton: 'Open Kiosk Screen',
      copyLinkButton: 'Copy Kiosk Link',
      linkCopied: 'Kiosk link copied',
      closeButton: 'Close',
      kioskTitle: 'Al-Noor Study Library — Student Check-In',
      kioskSubtitle: 'Enter your name and tap your university to check in.',
      kioskSubmit: 'Check In Now',
      kioskSuccessTitle: 'Welcome to Al-Noor Library!',
      kioskSuccessDesc: (name) => `${name}, you are checked in. Please take a seat.`,
      kioskNextStudent: 'Next Student',
      exitKiosk: 'Return to Cashier',
    },
    inside: {
      title: 'Currently Inside',
      searchPlaceholder: 'Search by student name, university, or seat...',
      emptyTitle: 'Study hall is currently empty',
      emptyDesc: 'Check in students from Fast Check-In or Student QR Mode to track seats and fees.',
      noMatches: 'No active students match your search.',
      goToCheckIn: 'Go to Fast Check-In',
      checkedInAt: 'In at',
      elapsed: 'Duration',
      estimatedFee: 'Current Fee',
      seatPrefix: 'Seat',
      checkoutButton: 'Checkout & Pay',
      editButtonAria: (name) => `Edit ${name}`,
      deleteButtonAria: (name) => `Delete ${name}`,
      editModalTitle: 'Edit Active Student',
      saveChangesButton: 'Save Changes',
      editedToast: (name) => `Updated ${name}`,
      deleteDialogTitle: 'Remove Student',
      deleteDialogMessage: (name) =>
        `Remove ${name} from currently inside? This will not be counted in checkout or cashbox.`,
      deleteConfirmButton: 'Remove',
      deletedToast: (name) => `Removed ${name}`,
      sampleTag: 'Demo',
      clearSampleBanner: 'Demo sample students are loaded for quick testing.',
      clearSampleButton: 'Clear Sample Data',
    },
    checkout: {
      title: 'Checkout & Payment',
      editTitle: 'Edit Completed Payment',
      studentLabel: 'Student',
      timeSpentLabel: 'Time Spent',
      amountDueLabel: 'Amount Due',
      amountHint: 'Editable for discounts, coffee, or printing extras.',
      paymentMethodLabel: 'Payment Method',
      cash: 'Cash',
      bankak: 'Bankak',
      bban: 'BBAN',
      bankakRefLabel: 'Transaction Ref',
      bankakRefPlaceholder: 'e.g. BNK-884120 or transfer reference',
      bankakRefHint: 'Optional — record transfer reference to verify against fake screenshots.',
      confirmButton: 'Confirm Payment',
      saveChangesButton: 'Save Changes',
      cancelButton: 'Cancel',
      paidToast: (name, amount) => `Payment recorded! ${name} — ${amount}`,
      updatedToast: 'Payment record updated',
    },
    cashbox: {
      title: 'Daily Cashbox & History',
      todayDateLabel: 'Today',
      totalCash: 'Total Cash',
      totalBankak: 'Total Bankak',
      totalBban: 'Total BBAN',
      grandTotal: 'Grand Total',
      totalStudents: 'Students Served',
      studentsUnit: 'students',
      copyWhatsapp: 'Copy WhatsApp Report',
      whatsappCopied: 'WhatsApp report copied to clipboard',
      exportCsv: 'Export CSV',
      csvExported: 'CSV file downloaded',
      closeDay: 'Close Day',
      completedLogTitle: 'Completed Checkouts',
      filterAll: 'All',
      filterCash: 'Cash',
      filterBankak: 'Bankak',
      filterBban: 'BBAN',
      emptyLogTitle: 'No completed checkouts yet',
      emptyLogDesc: 'Checked-out students and verified Cash or Bankak payments appear here.',
      colStudent: 'Student & University',
      colDuration: 'Duration',
      colPayment: 'Payment',
      colAmount: 'Amount',
      colActions: 'Actions',
      refPrefix: 'Ref',
      editButton: 'Edit',
      undoButton: 'Undo',
      undoToast: (name) => `${name} moved back to Currently Inside`,
      closeDayTitle: 'Close Day & Reset Register?',
      closeDayDesc: (activeCount) =>
        activeCount > 0
          ? `This archives today's totals and clears completed records. Note: ${activeCount} student(s) are still inside and will remain active.`
          : "This archives today's cashbox totals and resets the completed log for a fresh business day.",
      closeDayConfirm: 'Confirm Close Day',
      closeDayDone: 'Day closed and archived',
      pastArchives: 'Recent Closed Days',
    },
    settings: {
      title: 'Library Settings',
      lockedTitle: 'Settings Locked by Cashier PIN',
      lockedDesc: 'Enter your 4-digit PIN to edit capacity, pricing, or university presets.',
      unlockButton: 'Unlock Settings',
      capacityAndPricingTitle: 'Seat Capacity & Pricing',
      capacityTitle: 'Seat Capacity',
      maxSeatsLabel: 'Max Seat Capacity',
      pricingTitle: 'Pricing Rules',
      pricingModeLabel: 'Billing Model',
      flatDaily: 'Flat Daily Fee',
      hourlyRate: 'Hourly Rate',
      priceAmountLabel: 'Fee Amount',
      currencyLabel: 'Currency Symbol',
      hourlyNote: 'Hourly sessions round up per started hour (minimum 1 hour).',
      universitiesTitle: 'Quick-Tap Universities',
      universitiesDesc: 'Customize the instant buttons shown on Check-In and Student QR Mode.',
      addUniversityPlaceholder: 'Add university name...',
      addButton: 'Add',
      removeUniversityAria: (name) => `Remove ${name}`,
      securityTitle: 'Cashier PIN Protection',
      pinEnabledLabel: '4-digit PIN active (protects Settings & Close Day)',
      pinDisabledLabel: 'No PIN set (anyone can edit Settings or Close Day)',
      newPinPlaceholder: 'Enter 4-digit PIN',
      setPinButton: 'Set PIN',
      removePinButton: 'Disable PIN',
      pinHint: 'Uses a simple 4-digit numeric code.',
      pinInvalid: 'PIN must be exactly 4 digits.',
      pinSavedToast: 'Cashier PIN enabled',
      pinRemovedToast: 'Cashier PIN removed',
      cloudTitle: 'Cloud Sync (Firebase Firestore)',
      cloudDesc: 'Sign in with Google to back up check-ins and sync across cashier devices in real time. Local auto-save is always active.',
      cloudSignIn: 'Connect Google Cloud Sync',
      cloudSignOut: 'Sign Out',
      cloudSyncedAs: (email) => `Synced to cloud as ${email}`,
      cloudLocalOnly: 'Local auto-save active (offline-ready)',
      sampleTitle: 'Demo Sample Data',
      clearSampleButton: 'Clear Sample Data',
      reloadSampleButton: 'Load Sample Data',
      sampleClearedToast: 'Sample data cleared',
      sampleLoadedToast: 'Sample students loaded',
      directoryTitle: 'Returning Student Directory',
      directoryDesc: 'Students are saved automatically on check-in for fast autocomplete and stay saved after Close Day.',
      savedStudentsLabel: (count) => `Saved Students: ${count}`,
      clearDirectoryButton: 'Clear Directory',
      clearDirectoryConfirm: 'Confirm Clear',
      directoryClearedToast: 'Student directory cleared',
      appsScriptTitle: 'Google Apps Script Webhook',
      appsScriptDesc: 'Optional — paste your Web App URL to POST edit and delete sync events across devices.',
      appsScriptPlaceholder: 'https://script.google.com/macros/s/.../exec',
      appsScriptSaveButton: 'Save URL',
      appsScriptClearButton: 'Disconnect',
      appsScriptInvalid: 'Please enter a valid http(s) Web App URL.',
      appsScriptSavedToast: 'Google Apps Script URL saved',
      appsScriptClearedToast: 'Google Apps Script URL removed',
      savedToast: 'Settings saved',
    },
    pinModal: {
      title: 'Enter Cashier PIN',
      desc: 'Enter your 4-digit PIN to continue.',
      placeholder: '••••',
      wrongPin: 'Incorrect PIN. Please try again.',
      confirm: 'Unlock',
      cancel: 'Cancel',
    },
  },
  ar: {
    brandName: 'مكتبة النور',
    langToggle: 'English',
    themeToggleLight: 'التبديل للوضع النهاري',
    themeToggleDark: 'التبديل للوضع الليلي',
    tabs: {
      checkin: 'تسجيل دخول',
      inside: 'الموجودون حالياً',
      cashbox: 'الصندوق والسجل',
      settings: 'الإعدادات',
    },
    statusBar: {
      seatOccupancy: 'إشغال المقاعد',
      currentlyInside: 'الموجودون حالياً',
      checkedOutToday: 'المغادرون اليوم',
      available: 'متاح',
      fillingFast: 'شبه ممتلئ',
      full: 'ممتلئ',
      seatsLeft: (count) => (count === 1 ? 'مقعد واحد متبقي' : `${count} مقاعد متبقية`),
    },
    checkIn: {
      title: 'تسجيل دخول سريع',
      subtitle: 'سجّل وقت دخول الطالب وأضفه للقائمة النشطة بضغطة واحدة.',
      studentNameLabel: 'اسم الطالب',
      studentNamePlaceholder: 'مثال: طارق عثمان',
      universityLabel: 'الجامعة',
      otherUniversityLabel: 'جامعة أخرى',
      otherUniversityPlaceholder: 'اكتب اسم الجامعة أو المعهد...',
      seatLabel: 'رقم المقعد',
      seatPlaceholder: 'مثال: A-12',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: 'مثال: 0912345678',
      optionalTag: 'اختياري',
      submitButton: 'تسجيل دخول',
      fullWarning: 'القاعة ممتلئة حالياً. يمكنك التسجيل أو زيادة السعة من الإعدادات.',
      nameRequired: 'الرجاء إدخال اسم الطالب.',
      universityRequired: 'الرجاء اختيار أو كتابة اسم الجامعة.',
      checkedInToast: (name) => `تم تسجيل دخول ${name}`,
      qrCardTitle: 'تسجيل ذاتي بالباركود (وقت الذروة)',
      qrCardDesc: 'اسمح للطلاب بمسح الباركود أو استخدام شاشة التسجيل الذاتي لإدخال الاسم والجامعة مباشرة.',
      qrButton: 'وضع الباركود للطلاب',
      recentArrivals: 'أحدث المسجلين',
      noRecentArrivals: 'لم يسجل أي طالب دخولاً بعد.',
      viewAllInside: 'عرض كل الموجودين',
      returningSuggestionsLabel: 'اقتراحات الطلاب المسجلين سابقاً',
      returningBadge: 'مسجل سابقاً',
      duplicateTitle: 'تنبيه تسجيل مكرر',
      duplicateMessage: 'هذا الطالب مسجل دخول حالياً، هل تريد إضافته مرة أخرى؟',
      duplicateCancel: 'إلغاء',
      duplicateAddAnyway: 'إضافة على أي حال',
    },
    qrModal: {
      title: 'وضع الباركود للتسجيل الذاتي',
      subtitle: 'اعرض هذا الرمز عند الاستقبال أو افتح شاشة التسجيل الذاتي على جهاز لوحي.',
      scanHint: 'يمسح الطالب الرمز بكاميرا الهاتف لفتح نموذج تسجيل الدخول.',
      openKioskButton: 'فتح شاشة التسجيل الذاتي',
      copyLinkButton: 'نسخ رابط التسجيل',
      linkCopied: 'تم نسخ رابط التسجيل الذاتي',
      closeButton: 'إغلاق',
      kioskTitle: 'مكتبة النور — تسجيل دخول الطالب',
      kioskSubtitle: 'أدخل اسمك واختر جامعتك لتسجيل الدخول مباشرة.',
      kioskSubmit: 'تسجيل الدخول الآن',
      kioskSuccessTitle: 'مرحباً بك في مكتبة النور!',
      kioskSuccessDesc: (name) => `تم تسجيل دخولك يا ${name}. نتمنى لك مذاكرة موفقة.`,
      kioskNextStudent: 'الطالب التالي',
      exitKiosk: 'العودة لشاشة الكاشير',
    },
    inside: {
      title: 'الموجودون حالياً',
      searchPlaceholder: 'ابحث باسم الطالب أو الجامعة أو رقم المقعد...',
      emptyTitle: 'لا يوجد طلاب داخل القاعة حالياً',
      emptyDesc: 'ابدأ بتسجيل دخول الطلاب من تبويب تسجيل الدخول أو وضع الباركود.',
      noMatches: 'لا توجد نتائج مطابقة لبحثك.',
      goToCheckIn: 'الذهاب لتسجيل الدخول',
      checkedInAt: 'الدخول',
      elapsed: 'المدة',
      estimatedFee: 'المبلغ المستحق',
      seatPrefix: 'مقعد',
      checkoutButton: 'خروج ودفع',
      editButtonAria: (name) => `تعديل ${name}`,
      deleteButtonAria: (name) => `حذف ${name}`,
      editModalTitle: 'تعديل بيانات الطالب',
      saveChangesButton: 'حفظ التعديلات',
      editedToast: (name) => `تم تحديث بيانات ${name}`,
      deleteDialogTitle: 'تأكيد الحذف',
      deleteDialogMessage: (name) =>
        `هل أنت متأكد من حذف ${name}؟ لن يتم احتسابه في الصندوق أو الخروج.`,
      deleteConfirmButton: 'حذف',
      deletedToast: (name) => `تم حذف ${name}`,
      sampleTag: 'تجريبي',
      clearSampleBanner: 'توجد بيانات تجريبية جاهزة للمعاينة السريعة.',
      clearSampleButton: 'مسح البيانات التجريبية',
    },
    checkout: {
      title: 'خروج وتأكيد الدفع',
      editTitle: 'تعديل سجل الدفع',
      studentLabel: 'الطالب',
      timeSpentLabel: 'المدة المستغرقة',
      amountDueLabel: 'المبلغ المستحق',
      amountHint: 'قابل للتعديل في حال وجود خصم أو إضافات مثل القهوة أو الطباعة.',
      paymentMethodLabel: 'طريقة الدفع',
      cash: 'كاش',
      bankak: 'بنكك',
      bban: 'بيبان',
      bankakRefLabel: 'رقم العملية',
      bankakRefPlaceholder: 'مثال: BNK-884120 أو آخر 6 أرقام',
      bankakRefHint: 'اختياري — لتوثيق التحويل ومنع لقطات الشاشة المزيفة.',
      confirmButton: 'تأكيد الدفع',
      saveChangesButton: 'حفظ التعديلات',
      cancelButton: 'إلغاء',
      paidToast: (name, amount) => `تم تسجيل الدفع! ${name} — ${amount}`,
      updatedToast: 'تم تحديث سجل الدفع',
    },
    cashbox: {
      title: 'الصندوق والسجل اليومي',
      todayDateLabel: 'تاريخ اليوم',
      totalCash: 'إجمالي الكاش',
      totalBankak: 'إجمالي بنكك',
      totalBban: 'إجمالي بيبان',
      grandTotal: 'الإجمالي الكلي',
      totalStudents: 'إجمالي الطلاب',
      studentsUnit: 'طالب',
      copyWhatsapp: 'نسخ تقرير واتساب',
      whatsappCopied: 'تم نسخ تقرير واتساب بنجاح',
      exportCsv: 'تصدير إكسل',
      csvExported: 'تم تنزيل ملف السجل (CSV)',
      closeDay: 'إنهاء اليوم',
      completedLogTitle: 'سجل المغادرين اليوم',
      filterAll: 'الكل',
      filterCash: 'كاش',
      filterBankak: 'بنكك',
      filterBban: 'بيبان',
      emptyLogTitle: 'لا توجد عمليات خروج مكتملة اليوم',
      emptyLogDesc: 'ستظهر هنا كل عمليات الدفع بالكاش أو بنكك بمجرد خروج الطلاب.',
      colStudent: 'الطالب والجامعة',
      colDuration: 'المدة',
      colPayment: 'الدفع',
      colAmount: 'المبلغ',
      colActions: 'إجراء',
      refPrefix: 'رقم العملية',
      editButton: 'تعديل',
      undoButton: 'تراجع',
      undoToast: (name) => `تمت إعادة ${name} إلى قائمة الموجودين`,
      closeDayTitle: 'إنهاء اليوم وتصفير الصندوق؟',
      closeDayDesc: (activeCount) =>
        activeCount > 0
          ? `سيتم أرشفة إجماليات اليوم وتصفير سجل المغادرين. تنبيه: يوجد ${activeCount} طالب لا يزالون بالداخل وسيبقون في القائمة النشطة.`
          : 'سيتم أرشفة إجماليات الصندوق اليوم وتصفير سجل المغادرين لبدء يوم جديد.',
      closeDayConfirm: 'تأكيد إنهاء اليوم',
      closeDayDone: 'تم إنهاء اليوم وأرشفة التقرير',
      pastArchives: 'الأيام المؤرشفة مؤخراً',
    },
    settings: {
      title: 'إعدادات المكتبة',
      lockedTitle: 'الإعدادات مقفلة برمز الكاشير',
      lockedDesc: 'أدخل رمز PIN المكون من 4 أرقام لتعديل السعة أو التسعيرة أو الجامعات.',
      unlockButton: 'فتح الإعدادات',
      capacityAndPricingTitle: 'سعة المقاعد والتسعيرة',
      capacityTitle: 'سعة المقاعد',
      maxSeatsLabel: 'الحد الأقصى للمقاعد',
      pricingTitle: 'إعدادات التسعيرة',
      pricingModeLabel: 'نظام الاحتساب',
      flatDaily: 'سعر ثابت لليوم',
      hourlyRate: 'سعر بالساعة',
      priceAmountLabel: 'قيمة الرسوم',
      currencyLabel: 'رمز العملة',
      hourlyNote: 'يتم تقريب الساعة الجزئية للأعلى (بحد أدنى ساعة واحدة).',
      universitiesTitle: 'قائمة الجامعات السريعة',
      universitiesDesc: 'أضف أو احذف أزرار الجامعات التي تظهر في شاشة تسجيل الدخول والباركود.',
      addUniversityPlaceholder: 'أضف اسم جامعة جديدة...',
      addButton: 'إضافة',
      removeUniversityAria: (name) => `حذف ${name}`,
      securityTitle: 'قفل الكاشير (PIN)',
      pinEnabledLabel: 'رمز PIN مفعّل (يحمي الإعدادات وإنهاء اليوم)',
      pinDisabledLabel: 'غير مفعّل (يمكن تعديل الإعدادات مباشرة)',
      newPinPlaceholder: 'أدخل 4 أرقام',
      setPinButton: 'تفعيل الرمز',
      removePinButton: 'إلغاء القفل',
      pinHint: 'رمز بسيط مكون من 4 أرقام.',
      pinInvalid: 'يجب أن يتكون الرمز من 4 أرقام بالضبط.',
      pinSavedToast: 'تم تفعيل رمز الكاشير',
      pinRemovedToast: 'تم إلغاء رمز الكاشير',
      cloudTitle: 'المزامنة السحابية (Firebase Firestore)',
      cloudDesc: 'سجّل الدخول بحساب جوجل لحفظ البيانات سحابياً ومزامنتها بين الأجهزة، مع استمرار الحفظ المحلي الفوري.',
      cloudSignIn: 'ربط المزامنة بحساب جوجل',
      cloudSignOut: 'تسجيل خروج',
      cloudSyncedAs: (email) => `متصل سحابياً عبر ${email}`,
      cloudLocalOnly: 'الحفظ المحلي الفوري مفعّل (يعمل دون انقطاع)',
      sampleTitle: 'البيانات التجريبية',
      clearSampleButton: 'مسح البيانات التجريبية',
      reloadSampleButton: 'تحميل بيانات تجريبية',
      sampleClearedToast: 'تم مسح البيانات التجريبية',
      sampleLoadedToast: 'تم تحميل البيانات التجريبية',
      directoryTitle: 'دليل الطلاب المسجلين (الإكمال التلقائي)',
      directoryDesc: 'يُحفظ اسم الطالب وجامعته ورقم هاتفه تلقائياً عند تسجيل الدخول ويبقى محفوظاً حتى بعد إنهاء اليوم.',
      savedStudentsLabel: (count) => `الطلاب المحفوظون: ${count}`,
      clearDirectoryButton: 'مسح الدليل',
      clearDirectoryConfirm: 'تأكيد المسح',
      directoryClearedToast: 'تم مسح دليل الطلاب',
      appsScriptTitle: 'ربط Google Apps Script (اختياري)',
      appsScriptDesc: 'ألصق رابط Web App لإرسال تحديثات التعديل والحذف (POST) للمزامنة بين الأجهزة.',
      appsScriptPlaceholder: 'https://script.google.com/macros/s/.../exec',
      appsScriptSaveButton: 'حفظ الرابط',
      appsScriptClearButton: 'إلغاء الربط',
      appsScriptInvalid: 'الرجاء إدخال رابط Web App صحيح يبدأ بـ https://',
      appsScriptSavedToast: 'تم حفظ رابط Google Apps Script',
      appsScriptClearedToast: 'تم إزالة رابط Google Apps Script',
      savedToast: 'تم حفظ الإعدادات',
    },
    pinModal: {
      title: 'أدخل رمز الكاشير',
      desc: 'أدخل رمز PIN المكون من 4 أرقام للمتابعة.',
      placeholder: '••••',
      wrongPin: 'الرمز غير صحيح، حاول مرة أخرى.',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
    },
  },
};
