"use client";

import React, { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { DisciplineStatusBadge } from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSchool } from "@/features/school-context";
import { getDisciplineStatus } from "@/services/discipline.service";

const TEACHER_CLASS_ID = "cls-7a";

export default function TeacherStudentsPage() {
  const { students } = useSchool();
  const [search, setSearch] = useState("");

  const classStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => s.classId === TEACHER_CLASS_ID)
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.nis.toLowerCase().includes(q)
      );
  }, [students, search]);

  return (
    <DashboardLayout
      role="teacher"
      greetingTitle="Daftar Siswa Kelas VII A"
      greetingSubtitle="Data siswa yang berada di bawah perwalian Anda"
    >
      <PageHeader
        title="Siswa Kelas VII A"
        description="Hak akses guru dibatasi hanya untuk kelas yang diampu."
      />
      <Card>
        <CardHeader>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama atau NIS siswa..."
            className="w-full sm:w-72"
          />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Siswa</TableHead>
                <TableHead>NIS</TableHead>
                <TableHead>Poin Hati</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classStudents.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <StudentAvatar name={s.name} size="sm" />
                      <span className="font-medium text-[#1E293B]">
                        {s.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#64748B]">
                    {s.nis}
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
    </DashboardLayout>
  );
}
