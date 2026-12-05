export type UserRole = "admin" | "teacher" | "student";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  initials: string;
  assignedClassIds?: string[]; // Used by teacher role
  linkedStudentId?: string; // Used by student role
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category: "Akademik" | "Kedisiplinan" | "Kegiatan";
  author: string;
}
