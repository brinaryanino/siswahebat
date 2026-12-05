"use client";

import React from "react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { PageHeader } from "@/components/shared/page-header";
import { AttendanceStatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSchool } from "@/features/school-context";
import { formatShortDate } from "@/lib/utils";

const DEMO_STUDENT_ID = "stu-03";

export default function StudentAttendancePage() {
  const { attendance } = useSchool();
  const myAttendance = attendance.filter((a) => a.studentId === DEMO_STUDENT_ID);

  return (
    <DashboardLayout
      role="student"
      greetingTitle="Riwayat Absensi Saya"
      greetingSubtitle="Catatan jam datang, jam pulang, dan status kehadiran pribadi"
    >
      <PageHeader
        title="Riwayat Absensi"
        description="Menampilkan riwayat absensi pribadi Anda."
      />
      <Card>
        <CardContent className="pt-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Jam Datang</TableHead>
                <TableHead>Jam Pulang</TableHead>
                <TableHead>Metode</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myAttendance.map((item) => (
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
                  <TableCell className="text-xs text-[#64748B]">
                    {item.method}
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
    </DashboardLayout>
  );
}
