import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/rfid/cards
 * Registers or replaces a 10-digit RFID card UID for a student.
 *
 * TODO (Production Auth & DB): Verify real admin session/JWT and persist to `rfid_cards` table.
 */
export async function POST(req: NextRequest) {
  try {
    const adminHeader = req.headers.get("x-admin-role");
    if (adminHeader !== "admin") {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHORIZED",
          message: "Akses ditolak. Hanya admin yang dapat mendaftarkan kartu RFID.",
        },
        { status: 401 }
      );
    }

    const body = (await req.json()) as {
      student_id?: string;
      card_uid?: string;
    };

    const studentId = (body.student_id ?? "").trim();
    const cardUid = (body.card_uid ?? "").trim();

    if (!studentId) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_STUDENT",
          message: "ID siswa wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(cardUid)) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_CARD",
          message: "UID kartu wajib 10 digit angka (0-9).",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      card: {
        student_id: studentId,
        card_uid: cardUid,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      message: "Kartu RFID berhasil didaftarkan.",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        code: "SERVER_ERROR",
        message: "Gagal memproses pendaftaran kartu RFID.",
      },
      { status: 500 }
    );
  }
}
