export type ViolationSeverity = "ringan" | "sedang" | "berat";

export type DisciplineStatus = "Normal" | "Perlu Perhatian" | "Pembinaan";

export type CounselingStatus = "Menunggu" | "Dalam Pembinaan" | "Selesai";

export interface ViolationCategory {
  id: string;
  name: string;
  heartDeduction: number;
  severity: ViolationSeverity;
  description: string;
}

export interface ViolationRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  categoryId: string;
  categoryName: string;
  severity: ViolationSeverity;
  heartDeduction: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reportedBy: string;
  notes?: string;
}

export interface HeartHistoryRecord {
  id: string;
  studentId: string;
  studentName: string;
  change: number; // negative for deduction, positive for adjustment
  previousHearts: number;
  newHearts: number;
  reason: string;
  date: string;
  time: string;
}

export interface CounselingCase {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  enteredDate: string;
  status: CounselingStatus;
  counselorName: string;
  notes: string;
  lastUpdated: string;
}
