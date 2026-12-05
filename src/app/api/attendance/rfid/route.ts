import { NextRequest, NextResponse } from "next/server";
import { INITIAL_STUDENTS } from "@/lib/mock-data";

const DEDUP_INTERVAL_MS = Number(process.env.RFID_DEDUP_INTERVAL_MS ?? 3000);
const recentScans = new Map<string, number>();

/**
 * POST /api/attendance/rfid
 * Validates 10-digit USB RFID UID, enforces backend duplicate-scan protection,
 * and returns structured attendance result.
 *
 * TODO (Production DB): Replace INITIAL_STUDENTS lookup with Supabase/PostgreSQL
 * query against `rfid_cards` joined with `students` and insert into `attendance_records`.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      card_uid?: string;
      mode?: "checkin" | "checkout" | "check_points";
    };

    const cardUid = (body.card_uid ?? "").trim();
    const mode = body.mode ?? "checkin";

    if (!/^\d{10}$/.test(cardUid)) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_CARD",
          message: "Format UID tidak valid. Wajib 10 digit angka (0-9).",
        },
        { status: 400 }
      );
    }

    // Backend duplicate scan protection (idempotency window)
    const now = Date.now();
    const lastTap = recentScans.get(cardUid);
    if (lastTap && now - lastTap < DEDUP_INTERVAL_MS && mode !== "check_points") {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_SCAN",
          message: "Scan duplikat terdeteksi. Tunggu beberapa detik sebelum scan ulang.",
        },
        { status: 409 }
      );
    }

    // Lookup student by card_uid (or fallback demo mapping)
    const student = INITIAL_STUDENTS.find(
      (s) => s.rfidUid === cardUid || s.nis.padStart(10, "0") === cardUid
    );

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          code: "UNKNOWN_CARD",
          message: "Kartu belum terdaftar di sistem.",
        },
        { status: 404 }
      );
    }

    if (student.status !== "aktif") {
      return NextResponse.json(
        {
          success: false,
          code: "INACTIVE_CARD",
          message: "Kartu atau status siswa sedang nonaktif.",
        },
        { status: 403 }
      );
    }

    if (mode !== "check_points") {
      recentScans.set(cardUid, now);
    }

    return NextResponse.json({
      success: true,
      status: mode === "check_points" ? "info" : "present",
      attendance_type:
        mode === "checkout"
          ? "check_out"
          : mode === "check_points"
          ? "check_points"
          : "check_in",
      student: {
        id: student.id,
        name: student.name,
        class: student.className,
        hearts: student.hearts,
      },
      message:
        mode === "checkout"
          ? "Absensi pulang berhasil dicatat"
          : mode === "check_points"
          ? "Informasi poin hati siswa"
          : "Absensi berhasil dicatat",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        code: "SERVER_ERROR",
        message: "Terjadi kesalahan pada server saat memproses RFID.",
      },
      { status: 500 }
    );
  }
}
