"use client";

import React, { useState } from "react";
import { HeartHandshake, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { EmptyState } from "@/components/shared/empty-state";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { CounselingStatusBadge } from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSchool } from "@/features/school-context";
import { formatShortDate } from "@/lib/utils";
import type { CounselingCase, CounselingStatus } from "@/types/discipline";

export default function AdminCounselingPage() {
  const { counseling, students, violations, updateCounselingCase } =
    useSchool();
  const [activeCase, setActiveCase] = useState<CounselingCase | null>(null);
  const [statusInput, setStatusInput] =
    useState<CounselingStatus>("Dalam Pembinaan");
  const [notesInput, setNotesInput] = useState("");

  const openEditCase = (item: CounselingCase) => {
    setActiveCase(item);
    setStatusInput(item.status);
    setNotesInput(item.notes);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase) return;
    updateCounselingCase(activeCase.id, statusInput, notesInput);
    toast.success(
      `Status pembinaan ${activeCase.studentName} diperbarui menjadi "${statusInput}".`
    );
    setActiveCase(null);
  };

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Daftar Pembinaan Siswa"
      greetingSubtitle="Monitoring siswa dengan poin 0 hati dan tindak lanjut konseling"
    >
      <PageHeader
        title="Manajemen Pembinaan"
        description="Siswa yang mencapai 0 poin hati otomatis masuk ke daftar pembinaan."
      />

      {counseling.length === 0 ? (
        <EmptyState
          title="Tidak ada siswa dalam pembinaan"
          description="Semua siswa masih memiliki poin hati di atas 0."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {counseling.map((c) => {
            const student = students.find((s) => s.id === c.studentId);
            const studentViolations = violations.filter(
              (v) => v.studentId === c.studentId
            );

            return (
              <Card key={c.id}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <StudentAvatar name={c.studentName} size="md" />
                    <div>
                      <CardTitle>{c.studentName}</CardTitle>
                      <p className="text-xs text-[#64748B]">
                        Kelas {c.className} · Masuk{" "}
                        {formatShortDate(c.enteredDate)}
                      </p>
                    </div>
                  </div>
                  <CounselingStatusBadge status={c.status} />
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <span className="text-[#64748B]">Sisa Poin Hati:</span>
                    <HeartIndicator hearts={student?.hearts ?? 0} size="sm" />
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]">
                      <MessageSquareText className="h-3.5 w-3.5 text-[#2563EB]" />
                      Catatan Pembinaan ({c.counselorName})
                    </div>
                    <p className="rounded-xl border border-slate-100 bg-white p-3 text-xs text-[#64748B]">
                      {c.notes}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#1E293B]">
                      Riwayat Pelanggaran ({studentViolations.length})
                    </div>
                    <div className="space-y-1.5">
                      {studentViolations.slice(0, 3).map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-lg bg-pink-50/60 px-3 py-1.5 text-xs"
                        >
                          <span className="font-medium text-[#1E293B]">
                            {v.categoryName}
                          </span>
                          <span className="text-[#EC5B83]">
                            -{v.heartDeduction} hati · {formatShortDate(v.date)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditCase(c)}
                    >
                      <HeartHandshake className="h-4 w-4 text-[#2563EB]" />
                      Perbarui Status Pembinaan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(activeCase)}
        onOpenChange={(open) => !open && setActiveCase(null)}
      >
        <DialogContent>
          {activeCase && (
            <>
              <DialogHeader>
                <DialogTitle>
                  Update Pembinaan — {activeCase.studentName}
                </DialogTitle>
                <DialogDescription>
                  Ubah status proses pembinaan dan tambahkan catatan konseling.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#1E293B]">
                    Status Pembinaan
                  </label>
                  <select
                    value={statusInput}
                    onChange={(e) =>
                      setStatusInput(e.target.value as CounselingStatus)
                    }
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Dalam Pembinaan">Dalam Pembinaan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#1E293B]">
                    Catatan Konseling
                  </label>
                  <Input
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Tuliskan hasil atau tindak lanjut pembinaan..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveCase(null)}
                  >
                    Batal
                  </Button>
                  <Button type="submit">Simpan Perubahan</Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
