"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { AttendanceStatusBadge } from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AttendanceRecord } from "@/types/attendance";

export function RecentAttendanceCard({
  records,
}: {
  records: AttendanceRecord[];
}) {
  const recent = records.slice(0, 4);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Clock className="h-4 w-4" />
          </div>
          <CardTitle>Absensi Terbaru</CardTitle>
        </div>

        <Link
          href="/admin/attendance"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          Lihat Semua
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Waktu</TableHead>
              <TableHead>Nama Siswa</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-mono text-xs text-[#64748B]">
                  {item.checkInTime ?? "—"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar name={item.studentName} size="sm" />
                    <span className="font-medium text-[#1E293B]">
                      {item.studentName}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-[#64748B]">
                  {item.className}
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
  );
}
