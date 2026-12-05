"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Heart, Users } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { StatCard } from "@/components/shared/stat-card";
import {
  AttendanceStatusBadge,
  DisciplineStatusBadge,
} from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Button } from "@/components/ui/button";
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
import { TODAY_DATE } from "@/lib/mock-data";
import { getDisciplineStatus } from "@/services/discipline.service";

const TEACHER_CLASS_ID = "cls-7a";
const TEACHER_CLASS_NAME = "VII A";

export default function TeacherDashboardPage() {
  const { students, attendance, violations } = useSchool();

  const classData = useMemo(() => {
    const classStudents = students.filter(
      (s) => s.classId === TEACHER_CLASS_ID
    );
    const classAttendance = attendance.filter(
      (a) => a.date === TODAY_DATE && a.className === TEACHER_CLASS_NAME
    );
    const presentCount = classAttendance.filter(
      (a) => a.status === "Hadir" || a.status === "Terlambat"
    ).length;
    const classViolations = violations.filter(
      (v) => v.className === TEACHER_CLASS_NAME
    );
    const needAttention = classStudents.filter((s) => s.hearts <= 2).length;

    return {
      classStudents,
      classAttendance,
      presentCount,
      classViolations,
      needAttention,
    };
  }, [students, attendance, violations]);

  return (
    <DashboardLayout
      role="teacher"
      greetingTitle="Budi Santoso, S.Pd 👋"
      greetingSubtitle={`Wali Kelas ${TEACHER_CLASS_NAME} · Ringkasan kelas hari ini`}
    >
      <div className="space-y-6">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title={`Siswa Kelas ${TEACHER_CLASS_NAME}`}
            value={classData.classStudents.length}
            icon={<Users className="h-6 w-6" />}
            tone="blue"
          />
          <StatCard
            title="Hadir Hari Ini"
            value={classData.presentCount}
            icon={<CheckCircle2 className="h-6 w-6" />}
            tone="green"
          />
          <StatCard
            title="Perlu Perhatian / Pembinaan"
            value={classData.needAttention}
            icon={<Heart className="h-6 w-6 fill-[#EC5B83]" />}
            tone="pink"
          />
          <StatCard
            title="Total Pelanggaran Kelas"
            value={classData.classViolations.length}
            icon={<AlertTriangle className="h-6 w-6" />}
            tone="amber"
          />
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Monitoring Absensi Kelas {TEACHER_CLASS_NAME}</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/teacher/students">Daftar Siswa</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Siswa</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classData.classAttendance.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-mono text-xs text-[#64748B]">
                        {a.checkInTime ?? "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <StudentAvatar name={a.studentName} size="sm" />
                          <span className="font-medium text-[#1E293B]">
                            {a.studentName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <AttendanceStatusBadge status={a.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kedisiplinan Siswa Kelas {TEACHER_CLASS_NAME}</CardTitle>
              <Button size="sm" asChild>
                <Link href="/teacher/violations">Catat Pelanggaran</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Siswa</TableHead>
                    <TableHead>Poin Hati</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classData.classStudents.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <StudentAvatar name={s.name} size="sm" />
                          <span className="font-medium text-[#1E293B]">
                            {s.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <HeartIndicator hearts={s.hearts} size="sm" />
                      </TableCell>
                      <TableCell className="text-right">
                        <DisciplineStatusBadge
                          status={getDisciplineStatus(s.hearts)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
