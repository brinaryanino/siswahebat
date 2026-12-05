"use client";

import React from "react";
import Link from "next/link";
import { Radio, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchool } from "@/features/school-context";
import { ATTENDANCE_CONFIG, DISCIPLINE_CONFIG, SCHOOL_INFO } from "@/lib/constants";

export default function AdminSettingsPage() {
  const { resetDemoData } = useSchool();

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Pengaturan Sistem"
      greetingSubtitle="Konfigurasi simulasi aturan kedisiplinan dan absensi RFID"
    >
      <PageHeader
        title="Pengaturan Prototype"
        description="Aturan bisnis sementara disimpan di konfigurasi frontend dan dapat disesuaikan sebelum integrasi backend."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
              <CardTitle>Aturan Simulasi Saat Ini</CardTitle>
            </div>
            <Badge variant="warning">Draft Simulasi</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <div className="text-xs text-[#64748B]">Identitas Sekolah</div>
              <div className="font-bold text-[#1E293B]">{SCHOOL_INFO.name}</div>
              {SCHOOL_INFO.addresses.map((addr) => (
                <div key={addr} className="text-xs text-[#64748B]">
                  {addr}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-[#64748B]">Poin Hati Awal Mingguan</span>
              <span className="font-semibold text-[#1E293B]">
                {DISCIPLINE_CONFIG.MAX_HEARTS} Hati
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-[#64748B]">Batas Masuk Daftar Pembinaan</span>
              <span className="font-semibold text-[#1E293B]">
                {DISCIPLINE_CONFIG.COUNSELING_THRESHOLD} Hati
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-[#64748B]">Batas Jam Tepat Waktu</span>
              <span className="font-semibold text-[#1E293B]">
                {ATTENDANCE_CONFIG.ON_TIME_CUTOFF} WIB
              </span>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
              <strong>Catatan:</strong> Reset poin hati mingguan otomatis belum
              diaktifkan karena aturan final masih menunggu konfirmasi klien.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reset Data Simulasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-[#64748B]">
            <p>
              Seluruh perubahan selama demonstrasi (tambah/edit siswa, scan RFID,
              pencatatan pelanggaran, dan status pembinaan) disimpan secara lokal
              di browser. Gunakan tombol di bawah ini untuk mengembalikan data ke
              kondisi awal.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  resetDemoData();
                  toast.success("Data simulasi dikembalikan ke kondisi awal.");
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset ke Mock Data Awal
              </Button>
              <Button asChild>
                <Link href="/admin/settings/rfid-test">
                  <Radio className="h-4 w-4" />
                  Uji Hardware USB RFID
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
