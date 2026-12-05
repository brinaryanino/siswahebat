"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_CLASSES,
  INITIAL_COUNSELING,
  INITIAL_HEART_HISTORY,
  INITIAL_STUDENTS,
  INITIAL_VIOLATIONS,
  TODAY_DATE,
} from "@/lib/mock-data";
import { VIOLATION_TYPES } from "@/lib/constants";
import { simulateRfidScan } from "@/services/attendance.service";
import { applyViolation } from "@/services/discipline.service";
import {
  createStudentRecord,
  type StudentPayload,
} from "@/services/student.service";
import type { AttendanceRecord, RfidScanResult } from "@/types/attendance";
import type {
  CounselingCase,
  CounselingStatus,
  HeartHistoryRecord,
  ViolationRecord,
} from "@/types/discipline";
import type { SchoolClass, Student } from "@/types/student";
import type { Announcement } from "@/types/user";

const STORAGE_KEY = "siswa-hebat-prototype-v1";

interface SchoolState {
  students: Student[];
  classes: SchoolClass[];
  attendance: AttendanceRecord[];
  violations: ViolationRecord[];
  heartHistory: HeartHistoryRecord[];
  counseling: CounselingCase[];
  announcements: Announcement[];
}

interface SchoolContextValue extends SchoolState {
  isHydrated: boolean;
  addStudent: (payload: StudentPayload) => Student;
  updateStudent: (id: string, payload: StudentPayload) => void;
  deleteStudent: (id: string) => void;
  recordRfidTap: (
    rfidUid: string,
    timeStr?: string,
    mode?: "auto" | "checkin" | "checkout" | "check_points"
  ) => RfidScanResult;
  recordViolation: (params: {
    studentId: string;
    categoryId: string;
    reportedBy: string;
    notes?: string;
  }) => ViolationRecord | null;
  updateCounselingCase: (
    caseId: string,
    status: CounselingStatus,
    notes: string
  ) => void;
  resetDemoData: () => void;
}

const DEFAULT_STATE: SchoolState = {
  students: INITIAL_STUDENTS,
  classes: INITIAL_CLASSES,
  attendance: INITIAL_ATTENDANCE,
  violations: INITIAL_VIOLATIONS,
  heartHistory: INITIAL_HEART_HISTORY,
  counseling: INITIAL_COUNSELING,
  announcements: INITIAL_ANNOUNCEMENTS,
};

const SchoolContext = createContext<SchoolContextValue | null>(null);

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SchoolState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SchoolState>;
        if (Array.isArray(parsed.students) && parsed.students.length > 0) {
          setState({
            students: parsed.students ?? INITIAL_STUDENTS,
            classes: parsed.classes ?? INITIAL_CLASSES,
            attendance: parsed.attendance ?? INITIAL_ATTENDANCE,
            violations: parsed.violations ?? INITIAL_VIOLATIONS,
            heartHistory: parsed.heartHistory ?? INITIAL_HEART_HISTORY,
            counseling: parsed.counseling ?? INITIAL_COUNSELING,
            announcements: parsed.announcements ?? INITIAL_ANNOUNCEMENTS,
          });
        }
      }
    } catch {
      // Fallback to default state if localStorage is unavailable or corrupt
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, isHydrated]);

  const addStudent = (payload: StudentPayload): Student => {
    const newStudent = createStudentRecord(payload);
    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
    }));
    return newStudent;
  };

  const updateStudent = (id: string, payload: StudentPayload) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === id ? { ...s, ...payload } : s
      ),
      attendance: prev.attendance.map((a) =>
        a.studentId === id
          ? { ...a, studentName: payload.name, className: payload.className }
          : a
      ),
      violations: prev.violations.map((v) =>
        v.studentId === id
          ? { ...v, studentName: payload.name, className: payload.className }
          : v
      ),
      counseling: prev.counseling.map((c) =>
        c.studentId === id
          ? { ...c, studentName: payload.name, className: payload.className }
          : c
      ),
    }));
  };

  const deleteStudent = (id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      attendance: prev.attendance.filter((a) => a.studentId !== id),
      violations: prev.violations.filter((v) => v.studentId !== id),
      heartHistory: prev.heartHistory.filter((h) => h.studentId !== id),
      counseling: prev.counseling.filter((c) => c.studentId !== id),
    }));
  };

  const recordRfidTap = (
    rfidUid: string,
    timeStr?: string,
    mode: "auto" | "checkin" | "checkout" | "check_points" = "auto"
  ): RfidScanResult => {
    const tapTime = timeStr ?? getCurrentTimeHHMM();
    const { result, updatedRecords } = simulateRfidScan(
      rfidUid,
      state.students,
      state.attendance,
      TODAY_DATE,
      tapTime,
      mode
    );
    if (result.outcome === "success_in" || result.outcome === "success_out") {
      setState((prev) => ({
        ...prev,
        attendance: updatedRecords,
      }));
    }
    return result;
  };

  const recordViolation = ({
    studentId,
    categoryId,
    reportedBy,
    notes,
  }: {
    studentId: string;
    categoryId: string;
    reportedBy: string;
    notes?: string;
  }): ViolationRecord | null => {
    const student = state.students.find((s) => s.id === studentId);
    const category = VIOLATION_TYPES.find((c) => c.id === categoryId);
    if (!student || !category) return null;

    const nowTime = getCurrentTimeHHMM();
    const {
      updatedStudent,
      newViolation,
      newHeartHistory,
      newCounselingCase,
    } = applyViolation({
      student,
      category,
      reportedBy,
      notes,
      date: TODAY_DATE,
      time: nowTime,
      counselingCases: state.counseling,
    });

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === student.id ? updatedStudent : s
      ),
      violations: [newViolation, ...prev.violations],
      heartHistory: [newHeartHistory, ...prev.heartHistory],
      counseling: newCounselingCase
        ? [newCounselingCase, ...prev.counseling]
        : prev.counseling,
    }));

    return newViolation;
  };

  const updateCounselingCase = (
    caseId: string,
    status: CounselingStatus,
    notes: string
  ) => {
    setState((prev) => ({
      ...prev,
      counseling: prev.counseling.map((c) =>
        c.id === caseId
          ? { ...c, status, notes, lastUpdated: TODAY_DATE }
          : c
      ),
    }));
  };

  const resetDemoData = () => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <SchoolContext.Provider
      value={{
        ...state,
        isHydrated,
        addStudent,
        updateStudent,
        deleteStudent,
        recordRfidTap,
        recordViolation,
        updateCounselingCase,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) {
    throw new Error("useSchool must be used inside SchoolProvider");
  }
  return ctx;
}
