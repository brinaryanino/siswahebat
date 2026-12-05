import type { ViolationCategory } from "@/types/discipline";

/**
 * Business rule configuration for frontend simulation.
 * Stored centrally so rules can be adjusted or replaced by backend config later.
 */
export const DISCIPLINE_CONFIG = {
  MAX_HEARTS: 5,
  WARNING_THRESHOLD: 2, // 1-2 hearts -> Perlu Perhatian
  COUNSELING_THRESHOLD: 0, // 0 hearts -> Masuk Daftar Pembinaan
  WEEKLY_LABEL: "Minggu 1 – Desember 2026",
} as const;

export const SCHOOL_INFO = {
  name: "MI Al-Firdaus",
  appName: "Siswa Hebat",
  logoPath: "/logo-mi.jpg",
  addresses: [
    "Komplek Gempol Asri XII No. 4, Kota Bandung",
    "Jln. Rancamalang Baru No. 40, Kab. Bandung",
  ],
} as const;

export const ATTENDANCE_CONFIG = {
  ON_TIME_CUTOFF: "07:15",
  DEFAULT_SESSION: "pagi",
  SCHOOL_NAME: SCHOOL_INFO.name,
} as const;

export const VIOLATION_TYPES: ViolationCategory[] = [
  {
    id: "v-late",
    name: "Terlambat Masuk Sekolah",
    heartDeduction: 1,
    severity: "ringan",
    description: "Hadir melewati batas jam masuk 07:15 WIB.",
  },
  {
    id: "v-uniform",
    name: "Seragam Tidak Sesuai Aturan",
    heartDeduction: 1,
    severity: "ringan",
    description: "Tidak mengenakan atribut lengkap (dasi, ikat pinggang, atau sepatu).",
  },
  {
    id: "v-homework",
    name: "Tidak Mengerjakan Tugas",
    heartDeduction: 1,
    severity: "ringan",
    description: "Tidak mengumpulkan tugas mata pelajaran tanpa keterangan.",
  },
  {
    id: "v-gadget",
    name: "Menggunakan HP Saat Pelajaran",
    heartDeduction: 2,
    severity: "sedang",
    description: "Mengoperasikan ponsel saat jam belajar tanpa izin guru.",
  },
  {
    id: "v-skip",
    name: "Membolos Jam Pelajaran",
    heartDeduction: 2,
    severity: "sedang",
    description: "Meninggalkan kelas tanpa izin selama kegiatan belajar.",
  },
  {
    id: "v-fight",
    name: "Perkelahian / Pelanggaran Berat",
    heartDeduction: 3,
    severity: "berat",
    description: "Tindakan kekerasan atau pelanggaran tata tertib berat.",
  },
];

export const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutGrid" },
  { label: "Data Siswa", href: "/admin/students", icon: "Users" },
  { label: "Absensi RFID", href: "/admin/attendance", icon: "Radio" },
  { label: "Poin Kedisiplinan", href: "/admin/discipline", icon: "ShieldCheck" },
  { label: "Pembinaan", href: "/admin/counseling", icon: "HeartHandshake" },
  { label: "Laporan", href: "/admin/reports", icon: "FileText" },
] as const;

export const ADMIN_BOTTOM_NAV_ITEMS = [
  { label: "Pengaturan", href: "/admin/settings", icon: "Settings" },
  { label: "Keluar", href: "/login", icon: "LogOut" },
] as const;

export const TEACHER_NAV_ITEMS = [
  { label: "Dashboard Guru", href: "/teacher/dashboard", icon: "LayoutGrid" },
  { label: "Daftar Siswa", href: "/teacher/students", icon: "Users" },
  { label: "Catat Pelanggaran", href: "/teacher/violations", icon: "AlertTriangle" },
  { label: "Keluar", href: "/login", icon: "LogOut" },
] as const;

export const STUDENT_NAV_ITEMS = [
  { label: "Portal Saya", href: "/student/dashboard", icon: "LayoutGrid" },
  { label: "Riwayat Absensi", href: "/student/attendance", icon: "CalendarCheck" },
  { label: "Poin & Kedisiplinan", href: "/student/discipline", icon: "Heart" },
  { label: "Pengumuman", href: "/student/announcements", icon: "Megaphone" },
  { label: "Keluar", href: "/login", icon: "LogOut" },
] as const;
