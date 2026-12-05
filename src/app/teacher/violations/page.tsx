"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { PageHeader } from "@/components/shared/page-header";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSchool } from "@/features/school-context";
import { VIOLATION_TYPES } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

const TEACHER_CLASS_ID = "cls-7a";
const TEACHER_CLASS_NAME = "VII A";

export default function TeacherViolationsPage() {
  const { students, violations, recordViolation } = useSchool();

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === TEACHER_CLASS_ID),
    [students]
  );

  const classViolations = useMemo(
    () => violations.filter((v) => v.className === TEACHER_CLASS_NAME),
    [violations]
  );

  const [studentId, setStudentId] = useState(classStudents[0]?.id ?? "");
  const [categoryId, setCategoryId] = useState(VIOLATION_TYPES[0].id);
  const [notes, setNotes] = useState("");

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudentId = studentId || classStudents[0]?.id;
    if (!targetStudentId) return;

    const created = recordViolation({
      studentId: targetStudentId,
      categoryId,
      reportedBy: "Budi Santoso, S.Pd",
      notes,
    });

    if (created) {
      toast.success(
        `Pelanggaran dicatat untuk ${created.studentName} (-${created.heartDeduction} hati).`
      );
      setNotes("");
    }
  };

  return (
    <DashboardLayout
      role="teacher"
      greetingTitle="Pencatatan Pelanggaran"
      greetingSubtitle={`Catat pelanggaran siswa Kelas ${TEACHER_CLASS_NAME}`}
    >
      <PageHeader
        title="Pelanggaran Kelas VII A"
        description="Simulasi pencatatan pelanggaran oleh guru wali kelas."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
              <CardTitle>Form Catat Pelanggaran</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecord} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  Siswa Kelas {TEACHER_CLASS_NAME}
                </label>
                <select
                  value={studentId || classStudents[0]?.id || ""}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — Sisa {s.hearts} hati
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  Jenis Pelanggaran
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
                >
                  {VIOLATION_TYPES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (-{v.heartDeduction} hati)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  Catatan Guru
                </label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Keterangan singkat kejadian..."
                />
              </div>

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Catat Pelanggaran
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Riwayat Pelanggaran Kelas {TEACHER_CLASS_NAME}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Siswa</TableHead>
                  <TableHead>Pelanggaran</TableHead>
                  <TableHead className="text-right">Poin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classViolations.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="text-xs text-[#64748B]">
                      {formatShortDate(v.date)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <StudentAvatar name={v.studentName} size="sm" />
                        <span className="font-medium text-[#1E293B]">
                          {v.studentName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{v.categoryName}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="heart">-{v.heartDeduction} hati</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
