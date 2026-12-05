import type { Student } from "@/types/student";
import { DISCIPLINE_CONFIG } from "@/lib/constants";

export interface StudentPayload {
  nis: string;
  name: string;
  classId: string;
  className: string;
  gender: "L" | "P";
  rfidUid: string;
  parentPhone: string;
  address: string;
}

/** Filter students by search query and optional classId. */
export function filterStudents(
  students: Student[],
  query: string,
  classId: string
): Student[] {
  const normalized = query.trim().toLowerCase();
  return students.filter((s) => {
    const matchesClass = classId === "all" || s.classId === classId;
    const matchesQuery =
      !normalized ||
      s.name.toLowerCase().includes(normalized) ||
      s.nis.toLowerCase().includes(normalized) ||
      s.rfidUid.toLowerCase().includes(normalized);
    return matchesClass && matchesQuery;
  });
}

/** Create a new student record with default 5 hearts. */
export function createStudentRecord(payload: StudentPayload): Student {
  return {
    id: `stu-${Date.now()}`,
    ...payload,
    hearts: DISCIPLINE_CONFIG.MAX_HEARTS,
    status: "aktif",
  };
}
