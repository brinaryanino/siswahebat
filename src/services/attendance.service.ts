import { ATTENDANCE_CONFIG } from "@/lib/constants";
import type {
  AttendanceRecord,
  AttendanceStatus,
  RfidScanResult,
} from "@/types/attendance";
import type { Student } from "@/types/student";

/** Determine attendance status from check-in HH:mm string. */
export function resolveCheckInStatus(timeStr: string): AttendanceStatus {
  return timeStr <= ATTENDANCE_CONFIG.ON_TIME_CUTOFF ? "Hadir" : "Terlambat";
}

/**
 * Simulate RFID card tap at the school entrance kiosk.
 * Enforces business rule: a student cannot have two check-in records on the same date & session.
 */
export function simulateRfidScan(
  rfidUid: string,
  students: Student[],
  records: AttendanceRecord[],
  date: string,
  timeStr: string,
  mode: "auto" | "checkin" | "checkout" | "check_points" = "auto"
): { result: RfidScanResult; updatedRecords: AttendanceRecord[] } {
  const student = students.find(
    (s) => s.rfidUid.toLowerCase() === rfidUid.trim().toLowerCase()
  );

  if (!student) {
    return {
      result: {
        outcome: "unregistered",
        rfidUid,
        timestamp: timeStr,
        message: "Kartu tidak dikenali. Silakan hubungi petugas tata usaha sekolah.",
      },
      updatedRecords: records,
    };
  }

  if (mode === "check_points") {
    return {
      result: {
        outcome: "check_points",
        rfidUid: student.rfidUid,
        timestamp: timeStr,
        studentName: student.name,
        className: student.className,
        hearts: student.hearts,
        message: "Informasi Poin Hati Siswa",
      },
      updatedRecords: records,
    };
  }

  const existingIndex = records.findIndex(
    (r) =>
      r.studentId === student.id &&
      r.date === date &&
      r.session === ATTENDANCE_CONFIG.DEFAULT_SESSION
  );

  // Already has a record for today's session
  if (existingIndex !== -1) {
    const existing = records[existingIndex];
    const shouldCheckOut =
      mode === "checkout" || (mode === "auto" && existing.checkInTime && !existing.checkOutTime);

    if (shouldCheckOut && existing.checkInTime && !existing.checkOutTime) {
      const updated = [...records];
      updated[existingIndex] = {
        ...existing,
        checkOutTime: timeStr,
      };
      return {
        result: {
          outcome: "success_out",
          rfidUid: student.rfidUid,
          timestamp: timeStr,
          studentName: student.name,
          className: student.className,
          status: existing.status,
          message: "Berhasil Absen Pulang",
        },
        updatedRecords: updated,
      };
    }

    return {
      result: {
        outcome: "duplicate",
        rfidUid: student.rfidUid,
        timestamp: timeStr,
        studentName: student.name,
        className: student.className,
        status: existing.status,
        message: "Absensi sudah tercatat untuk hari ini. Tidak ada catatan ganda.",
      },
      updatedRecords: records,
    };
  }

  // New check-in record
  const status = resolveCheckInStatus(timeStr);
  const newRecord: AttendanceRecord = {
    id: `att-${Date.now()}`,
    studentId: student.id,
    studentName: student.name,
    className: student.className,
    date,
    session: ATTENDANCE_CONFIG.DEFAULT_SESSION,
    checkInTime: timeStr,
    checkOutTime: null,
    status,
    method: "RFID",
  };

  return {
    result: {
      outcome: "success_in",
      rfidUid: student.rfidUid,
      timestamp: timeStr,
      studentName: student.name,
      className: student.className,
      status,
      message: "Berhasil Absen Datang",
    },
    updatedRecords: [newRecord, ...records],
  };
}
