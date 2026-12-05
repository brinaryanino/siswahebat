"use client";

import React, { useMemo } from "react";
import { CalendarCheck, Clock, Heart, Megaphone, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import {
  AttendanceStatusBadge,
  DisciplineStatusBadge,
} from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSchool } from "@/features/school-context";
import { DISCIPLINE_CONFIG } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";
import { getDisciplineStatus } from "@/services/discipline.service";

const DEMO_STUDENT_ID = "stu-03"; // Daffa Ramadhan

export default function StudentDashboardPage() {
  const { students, attendance, violations, announcements } = useSchool();

  const student =
    students.find((s) => s.id === DEMO_STUDENT_ID) ?? students[0];

  const myAttendance = useMemo(
    () => attendance.filter((a) => a.studentId === student?.id),
    [attendance, student]
  );

  const myViolations = useMemo(
    () => violations.filter((v) => v.studentId === student?.id),
    [violations, student]
  );

  const summary = useMemo(() => {
    const hadir = myAttendance.filter((a) => a.status === "Hadir").length;
    const terlambat = myAttendance.filter(
      (a) => a.status === "Terlambat"
    ).length;
    const tidakHadir = myAttendance.filter(
      (a) => a.status === "Tidak Hadir"
    ).length;
    return { hadir, terlambat, tidakHadir };
  }, [myAttendance]);

  if (!student) return null;

  const disciplineStatus = getDisciplineStatus(student.hearts);

  return (
    <DashboardLayout
      role="student"
      greetingTitle={`Halo, ${student.name} 👋`}
      greetingSubtitle={`Kelas ${student.className} · NIS ${student.nis}`}
    >
      <div className="space-y-6">
        {/* Personal Greeting + Weekly Heart Status */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardContent className="flex items-center gap-4 pt-6">
              <StudentAvatar name={student.name} size="lg" />
              <div className="min-w-0">
                <Badge variant="default" className="mb-1">
                  Kelas {student.className}
                </Badge>
                <h3 className="truncate text-lg font-bold text-[#1E293B]">
                  {student.name}
                </h3>
                <p className="text-xs text-[#64748B]">
                  Kartu RFID: <span className="font-mono">{student.rfidUid}</span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 fill-[#EC5B83] text-[#EC5B83]" />
                <CardTitle>Status Hati Mingguan</CardTitle>
              </div>
              <DisciplineStatusBadge status={disciplineStatus} />
            </CardHeader>
            <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <HeartIndicator hearts={student.hearts} size="lg" />
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Periode: {DISCIPLINE_CONFIG.WEEKLY_LABEL}
                </p>
              </div>
              <div className="rounded-xl bg-pink-50/80 px-4 py-2.5 text-xs text-[#9D174D]">
                Sisa{" "}
                <strong>
                  {student.hearts} dari {DISCIPLINE_CONFIG.MAX_HEARTS} hati
                </strong>{" "}
                tersisa minggu ini.
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-3.5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981]">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1E293B]">
                  {summary.hadir}
                </div>
                <div className="text-xs text-[#64748B]">Total Kehadiran</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3.5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1E293B]">
                  {summary.terlambat}
                </div>
                <div className="text-xs text-[#64748B]">Total Keterlambatan</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3.5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#EF4444]">
                <XCircle className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1E293B]">
                  {summary.tidakHadir}
                </div>
                <div className="text-xs text-[#64748B]">Total Ketidakhadiran</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance History & Discipline History */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Absensi Saya</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Datang</TableHead>
                    <TableHead>Pulang</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myAttendance.slice(0, 5).map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs text-[#64748B]">
                        {formatShortDate(item.date)}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {item.checkInTime ?? "—"}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-[#64748B]">
                        {item.checkOutTime ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <AttendanceStatusBadge status={item.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Kedisiplinan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myViolations.length === 0 ? (
                <p className="rounded-xl bg-emerald-50 p-4 text-xs text-[#10B981]">
                  Hebat! Belum ada catatan pelanggaran untukmu.
                </p>
              ) : (
                myViolations.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-slate-100 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1E293B]">
                        {v.categoryName}
                      </span>
                      <Badge variant="heart">-{v.heartDeduction} hati</Badge>
                    </div>
                    <div className="mt-1 text-xs text-[#64748B]">
                      {formatShortDate(v.date)} · Dicatat oleh {v.reportedBy}
                    </div>
                    {v.notes && (
                      <div className="mt-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-[#64748B]">
                        Catatan: {v.notes}
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Announcements */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#2563EB]" />
              <CardTitle>Pengumuman Sekolah</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <Badge variant="default">{ann.category}</Badge>
                  <span className="text-[11px] text-[#64748B]">
                    {formatShortDate(ann.date)}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#1E293B]">
                  {ann.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                  {ann.content}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
