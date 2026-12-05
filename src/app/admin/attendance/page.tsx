"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Radio } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterDropdown } from "@/components/shared/filter-dropdown";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { AttendanceStatusBadge } from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { formatShortDate } from "@/lib/utils";
import type { AttendanceRecord } from "@/types/attendance";

export default function AdminAttendancePage() {
  const { attendance, classes } = useSchool();
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailRecord, setDetailRecord] = useState<AttendanceRecord | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendance.filter((item) => {
      const matchSearch =
        !q ||
        item.studentName.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q);
      const matchDate = !dateFilter || item.date === dateFilter;
      const matchClass =
        classFilter === "all" || item.className === classFilter;
      const matchStatus =
        statusFilter === "all" || item.status === statusFilter;
      return matchSearch && matchDate && matchClass && matchStatus;
    });
  }, [attendance, search, dateFilter, classFilter, statusFilter]);

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Absensi RFID & Riwayat"
      greetingSubtitle="Pantau log absensi harian siswa dari pemindaian kartu RFID"
    >
      <PageHeader
        title="Manajemen Absensi"
        description="Filter riwayat absensi berdasarkan tanggal, kelas, dan status kehadiran."
        action={
          <Button asChild>
            <Link href="/rfid/kiosk">
              <Radio className="h-4 w-4" />
              Buka RFID Kiosk
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex-wrap gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama siswa..."
              className="w-full sm:w-64"
            />
            <Input
              type="date"
              aria-label="Filter tanggal"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-44"
            />
            <FilterDropdown
              label="Filter kelas"
              value={classFilter}
              onChange={setClassFilter}
              options={[
                { label: "Semua Kelas", value: "all" },
                ...classes.map((c) => ({
                  label: `Kelas ${c.name}`,
                  value: c.name,
                })),
              ]}
              className="w-full sm:w-40"
            />
            <FilterDropdown
              label="Filter status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { label: "Semua Status", value: "all" },
                { label: "Hadir", value: "Hadir" },
                { label: "Terlambat", value: "Terlambat" },
                { label: "Tidak Hadir", value: "Tidak Hadir" },
              ]}
              className="w-full sm:w-40"
            />
            {dateFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDateFilter("")}
              >
                Reset Tanggal
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <EmptyState
              title="Belum ada data absensi"
              description="Tidak ditemukan catatan absensi yang sesuai filter."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Nama Siswa</TableHead>
                  <TableHead>Kelas</TableHead>
                  <TableHead>Jam Datang</TableHead>
                  <TableHead>Jam Pulang</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs text-[#64748B]">
                      {formatShortDate(item.date)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar name={item.studentName} size="sm" />
                        <span className="font-medium text-[#1E293B]">
                          {item.studentName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="neutral">{item.className}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#1E293B]">
                      {item.checkInTime ?? "—"}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#64748B]">
                      {item.checkOutTime ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{item.method}</Badge>
                    </TableCell>
                    <TableCell>
                      <AttendanceStatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDetailRecord(item)}
                        aria-label={`Detail absensi ${item.studentName}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(detailRecord)}
        onOpenChange={(open) => !open && setDetailRecord(null)}
      >
        <DialogContent>
          {detailRecord && (
            <>
              <DialogHeader>
                <DialogTitle>Detail Absensi Siswa</DialogTitle>
                <DialogDescription>
                  Catatan sesi {detailRecord.session} pada{" "}
                  {formatShortDate(detailRecord.date)}.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2.5">
                    <StudentAvatar name={detailRecord.studentName} size="md" />
                    <div>
                      <div className="font-semibold text-[#1E293B]">
                        {detailRecord.studentName}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        Kelas {detailRecord.className}
                      </div>
                    </div>
                  </div>
                  <AttendanceStatusBadge status={detailRecord.status} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 p-3">
                    <div className="text-xs text-[#64748B]">Jam Datang</div>
                    <div className="mt-1 font-mono font-semibold text-[#1E293B]">
                      {detailRecord.checkInTime ?? "Belum tercatat"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-3">
                    <div className="text-xs text-[#64748B]">Jam Pulang</div>
                    <div className="mt-1 font-mono font-semibold text-[#1E293B]">
                      {detailRecord.checkOutTime ?? "Belum tercatat"}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
