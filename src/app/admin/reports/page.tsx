"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { FilterDropdown } from "@/components/shared/filter-dropdown";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { DisciplineStatusBadge } from "@/components/shared/status-badge";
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
import { getDisciplineStatus } from "@/services/discipline.service";

export default function AdminReportsPage() {
  const { students, attendance, violations } = useSchool();
  const [period, setPeriod] = useState("minggu-ini");

  const summary = useMemo(() => {
    const hadir = attendance.filter((a) => a.status === "Hadir").length;
    const terlambat = attendance.filter((a) => a.status === "Terlambat").length;
    const tidakHadir = attendance.filter(
      (a) => a.status === "Tidak Hadir"
    ).length;

    return {
      hadir,
      terlambat,
      tidakHadir,
      totalViolations: violations.length,
      counselingStudents: students.filter((s) => s.hearts === 0).length,
    };
  }, [students, attendance, violations]);

  const handleExportCsv = () => {
    const header = "NIS,Nama Siswa,Kelas,Sisa Poin Hati,Status Kedisiplinan,Total Pelanggaran";
    const rows = students.map((s) => {
      const count = violations.filter((v) => v.studentId === s.id).length;
      const status = getDisciplineStatus(s.hearts);
      return `${s.nis},"${s.name}",${s.className},${s.hearts},${status},${count}`;
    });
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-siswa-hebat-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Laporan CSV berhasil diunduh.");
  };

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Laporan Kehadiran & Kedisiplinan"
      greetingSubtitle="Rekapitulasi data absensi, pelanggaran, dan poin hati siswa"
    >
      <PageHeader
        title="Laporan Sekolah"
        description="Ringkasan data simulasi yang dapat difilter dan diekspor ke format CSV."
        action={
          <div className="flex items-center gap-2">
            <FilterDropdown
              label="Periode laporan"
              value={period}
              onChange={setPeriod}
              options={[
                { label: "Minggu Ini", value: "minggu-ini" },
                { label: "Bulan Ini", value: "bulan-ini" },
                { label: "Semester Ganjil", value: "semester" },
              ]}
            />
            <Button onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              Unduh CSV
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium text-[#64748B]">
              Total Catatan Hadir
            </div>
            <div className="mt-1 text-2xl font-bold text-[#10B981]">
              {summary.hadir}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium text-[#64748B]">
              Total Terlambat
            </div>
            <div className="mt-1 text-2xl font-bold text-[#F59E0B]">
              {summary.terlambat}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium text-[#64748B]">
              Total Pelanggaran
            </div>
            <div className="mt-1 text-2xl font-bold text-[#EC5B83]">
              {summary.totalViolations}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs font-medium text-[#64748B]">
              Siswa Dalam Pembinaan
            </div>
            <div className="mt-1 text-2xl font-bold text-[#EF4444]">
              {summary.counselingStudents}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#2563EB]" />
            <CardTitle>Rekap Kedisiplinan per Siswa</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NIS</TableHead>
                <TableHead>Nama Siswa</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Poin Hati</TableHead>
                <TableHead>Jumlah Pelanggaran</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => {
                const count = violations.filter(
                  (v) => v.studentId === s.id
                ).length;
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs text-[#64748B]">
                      {s.nis}
                    </TableCell>
                    <TableCell className="font-medium text-[#1E293B]">
                      {s.name}
                    </TableCell>
                    <TableCell>{s.className}</TableCell>
                    <TableCell>
                      <HeartIndicator hearts={s.hearts} size="sm" />
                    </TableCell>
                    <TableCell>{count} kali</TableCell>
                    <TableCell>
                      <DisciplineStatusBadge
                        status={getDisciplineStatus(s.hearts)}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
