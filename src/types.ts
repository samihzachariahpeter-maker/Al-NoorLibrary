export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'checkin' | 'inside' | 'cashbox' | 'settings';
export type PricingMode = 'flat' | 'hourly';
export type SessionStatus = 'active' | 'completed';
export type PaymentMethod = 'none' | 'cash' | 'bankak' | 'bban';
export type PaymentFilter = 'all' | 'cash' | 'bankak' | 'bban';
export type CapacityLevel = 'available' | 'busy' | 'full';

export interface LibrarySettings {
  maxSeats: number;
  pricingMode: PricingMode;
  priceAmount: number;
  currency: string;
  universities: string[];
  pinHash: string;
  appsScriptUrl?: string;
}

export interface DirectoryStudent {
  id: string;
  studentName: string;
  university: string;
  phone: string;
  lastVisitAt: number;
  visitCount: number;
}

export interface StudentSession {
  id: string;
  studentName: string;
  university: string;
  seatNumber: string;
  phone: string;
  checkInTime: number;
  checkOutTime: number;
  status: SessionStatus;
  paymentMethod: PaymentMethod;
  bankakRef: string;
  amountPaid: number;
  isSample: boolean;
  dayKey: string;
}

export interface DailyArchive {
  id: string;
  dayKey: string;
  totalCash: number;
  totalBankak: number;
  totalBban?: number;
  grandTotal: number;
  totalStudents: number;
  currency: string;
  closedAt: number;
}

export interface CapacityStatus {
  occupied: number;
  maxSeats: number;
  percent: number;
  level: CapacityLevel;
  isFull: boolean;
  availableSeats: number;
}

export interface CashboxSummary {
  totalCash: number;
  totalBankak: number;
  totalBban: number;
  grandTotal: number;
  totalStudents: number;
  cashCount: number;
  bankakCount: number;
  bbanCount: number;
}
