export type Gender = "L" | "P";

export interface Student {
  id: string;
  nis: string;
  name: string;
  classId: string;
  className: string;
  gender: Gender;
  rfidUid: string;
  hearts: number;
  parentPhone: string;
  address: string;
  status: "aktif" | "nonaktif";
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: "VII" | "VIII" | "IX";
  homeroomTeacher: string;
  room: string;
  capacity: number;
}
