import { DISCIPLINE_CONFIG } from "@/lib/constants";
import type {
  CounselingCase,
  DisciplineStatus,
  HeartHistoryRecord,
  ViolationCategory,
  ViolationRecord,
} from "@/types/discipline";
import type { Student } from "@/types/student";

/** Derive discipline status badge from remaining hearts. */
export function getDisciplineStatus(hearts: number): DisciplineStatus {
  if (hearts <= DISCIPLINE_CONFIG.COUNSELING_THRESHOLD) return "Pembinaan";
  if (hearts <= DISCIPLINE_CONFIG.WARNING_THRESHOLD) return "Perlu Perhatian";
  return "Normal";
}

/**
 * Record a violation for a student, deduct hearts (clamped at 0),
 * append heart history, and auto-create a counseling case if hearts reach 0.
 */
export function applyViolation(params: {
  student: Student;
  category: ViolationCategory;
  reportedBy: string;
  notes?: string;
  date: string;
  time: string;
  counselingCases: CounselingCase[];
}): {
  updatedStudent: Student;
  newViolation: ViolationRecord;
  newHeartHistory: HeartHistoryRecord;
  newCounselingCase: CounselingCase | null;
} {
  const { student, category, reportedBy, notes, date, time, counselingCases } = params;
  const previousHearts = student.hearts;
  const newHearts = Math.max(0, previousHearts - category.heartDeduction);

  const updatedStudent: Student = {
    ...student,
    hearts: newHearts,
  };

  const newViolation: ViolationRecord = {
    id: `vio-${Date.now()}`,
    studentId: student.id,
    studentName: student.name,
    className: student.className,
    categoryId: category.id,
    categoryName: category.name,
    severity: category.severity,
    heartDeduction: category.heartDeduction,
    date,
    time,
    reportedBy,
    notes: notes?.trim() || undefined,
  };

  const newHeartHistory: HeartHistoryRecord = {
    id: `hh-${Date.now()}`,
    studentId: student.id,
    studentName: student.name,
    change: -(previousHearts - newHearts),
    previousHearts,
    newHearts,
    reason: category.name,
    date,
    time,
  };

  const alreadyInCounseling = counselingCases.some(
    (c) => c.studentId === student.id && c.status !== "Selesai"
  );

  const newCounselingCase: CounselingCase | null =
    newHearts === 0 && !alreadyInCounseling
      ? {
          id: `cns-${Date.now()}`,
          studentId: student.id,
          studentName: student.name,
          className: student.className,
          enteredDate: date,
          status: "Menunggu",
          counselorName: "Dra. Nurul Hidayah (Guru BK)",
          notes: `Masuk pembinaan otomatis setelah pelanggaran: ${category.name}.`,
          lastUpdated: date,
        }
      : null;

  return {
    updatedStudent,
    newViolation,
    newHeartHistory,
    newCounselingCase,
  };
}
