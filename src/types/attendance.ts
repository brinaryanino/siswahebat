export type AttendanceStatus = "Hadir" | "Terlambat" | "Tidak Hadir";

export type AttendanceSession = "pagi" | "siang";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string; // YYYY-MM-DD
  session: AttendanceSession;
  checkInTime: string | null; // HH:mm
  checkOutTime: string | null; // HH:mm
  status: AttendanceStatus;
  method: "RFID" | "Manual";
}

export interface AttendanceTrendPoint {
  label: string;
  date: string;
  percentage: number;
  presentCount: number;
  totalCount: number;
}

export type RfidScanOutcome =
  | "success_in"
  | "success_out"
  | "check_points"
  | "duplicate"
  | "unregistered";

export interface RfidScanResult {
  outcome: RfidScanOutcome;
  rfidUid: string;
  timestamp: string;
  studentName?: string;
  className?: string;
  status?: AttendanceStatus;
  hearts?: number;
  message: string;
}
