"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Heart, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { EmptyState } from "@/components/shared/empty-state";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSchool } from "@/features/school-context";
import { VIOLATION_TYPES } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

const violationSchema = z.object({
  studentId: z.string().min(1, "Pilih siswa"),
  categoryId: z.string().min(1, "Pilih jenis pelanggaran"),
  notes: z.string().optional(),
});

type ViolationFormValues = z.infer<typeof violationSchema>;

export default function AdminDisciplinePage() {
  const { students, violations, heartHistory, recordViolation } = useSchool();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ViolationFormValues>({
    resolver: zodResolver(violationSchema),
    defaultValues: {
      studentId: students[0]?.id ?? "",
      categoryId: VIOLATION_TYPES[0].id,
      notes: "",
    },
  });

  const selectedCategory = VIOLATION_TYPES.find(
    (c) => c.id === watch("categoryId")
  );

  const filteredViolations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return violations.filter(
      (v) =>
        !q ||
        v.studentName.toLowerCase().includes(q) ||
        v.categoryName.toLowerCase().includes(q) ||
        v.className.toLowerCase().includes(q)
    );
  }, [violations, search]);

  const onSubmit = (values: ViolationFormValues) => {
    const created = recordViolation({
      studentId: values.studentId,
      categoryId: values.categoryId,
      reportedBy: "Admin Sekolah",
      notes: values.notes,
    });
    if (created) {
      toast.success(
        `Pelanggaran dicatat untuk ${created.studentName} (-${created.heartDeduction} hati).`
      );
      setModalOpen(false);
      reset();
    }
  };

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Poin Kedisiplinan & Pelanggaran"
      greetingSubtitle="Kelola pelanggaran siswa dan pantau pengurangan poin 5 hati"
    >
      <PageHeader
        title="Manajemen Kedisiplinan"
        description="Catat pelanggaran siswa dan pantau riwayat pengurangan poin hati."
        action={
          <Button
            onClick={() => {
              reset({
                studentId: students[0]?.id ?? "",
                categoryId: VIOLATION_TYPES[0].id,
                notes: "",
              });
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Catat Pelanggaran
          </Button>
        }
      />

      <Tabs defaultValue="violations">
        <TabsList>
          <TabsTrigger value="violations">Daftar Pelanggaran</TabsTrigger>
          <TabsTrigger value="hearts">Riwayat Poin Hati</TabsTrigger>
          <TabsTrigger value="students-points">Poin Semua Siswa</TabsTrigger>
        </TabsList>

        <TabsContent value="violations">
          <Card>
            <CardHeader>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari siswa atau jenis pelanggaran..."
                className="w-full sm:w-80"
              />
            </CardHeader>
            <CardContent>
              {filteredViolations.length === 0 ? (
                <EmptyState
                  title="Tidak ada pelanggaran ditemukan"
                  description="Belum ada pelanggaran yang cocok dengan pencarian."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Siswa</TableHead>
                      <TableHead>Pelanggaran</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Pengurangan</TableHead>
                      <TableHead>Pelapor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredViolations.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="text-xs text-[#64748B]">
                          {formatShortDate(v.date)} · {v.time}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <StudentAvatar name={v.studentName} size="sm" />
                            <div>
                              <div className="font-medium text-[#1E293B]">
                                {v.studentName}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                Kelas {v.className}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-[#1E293B]">
                            {v.categoryName}
                          </div>
                          {v.notes && (
                            <div className="text-xs text-[#64748B]">
                              {v.notes}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              v.severity === "berat"
                                ? "danger"
                                : v.severity === "sedang"
                                ? "warning"
                                : "neutral"
                            }
                          >
                            {v.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="heart">-{v.heartDeduction} hati</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-[#64748B]">
                          {v.reportedBy}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hearts">
          <Card>
            <CardContent className="pt-5">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Siswa</TableHead>
                    <TableHead>Alasan Perubahan</TableHead>
                    <TableHead>Sebelum</TableHead>
                    <TableHead>Sesudah</TableHead>
                    <TableHead>Perubahan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {heartHistory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs text-[#64748B]">
                        {formatShortDate(item.date)} · {item.time}
                      </TableCell>
                      <TableCell className="font-medium text-[#1E293B]">
                        {item.studentName}
                      </TableCell>
                      <TableCell className="text-sm text-[#64748B]">
                        {item.reason}
                      </TableCell>
                      <TableCell>{item.previousHearts} hati</TableCell>
                      <TableCell className="font-semibold text-[#1E293B]">
                        {item.newHearts} hati
                      </TableCell>
                      <TableCell>
                        <Badge variant="heart">{item.change} hati</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students-points">
          <Card>
            <CardContent className="pt-5">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Siswa</TableHead>
                    <TableHead>Kelas</TableHead>
                    <TableHead>Sisa Poin Hati</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s) => (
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
                        <Badge variant="neutral">{s.className}</Badge>
                      </TableCell>
                      <TableCell>
                        <HeartIndicator hearts={s.hearts} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Record Violation Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Catat Pelanggaran Siswa</DialogTitle>
            <DialogDescription>
              Poin hati siswa akan berkurang otomatis sesuai aturan simulasi. Jika
              mencapai 0 hati, siswa otomatis masuk daftar pembinaan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                Pilih Siswa
              </label>
              <select
                {...register("studentId")}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.className}) — Sisa {s.hearts} hati
                  </option>
                ))}
              </select>
              {errors.studentId && (
                <p className="text-xs text-[#EF4444]">
                  {errors.studentId.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                Jenis Pelanggaran
              </label>
              <select
                {...register("categoryId")}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
              >
                {VIOLATION_TYPES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} (-{cat.heartDeduction} hati)
                  </option>
                ))}
              </select>
            </div>

            {selectedCategory && (
              <div className="flex items-start gap-2.5 rounded-xl bg-pink-50/80 p-3 text-xs text-[#9D174D]">
                <Heart className="mt-0.5 h-4 w-4 shrink-0 fill-[#EC5B83] text-[#EC5B83]" />
                <div>
                  <div className="font-semibold">
                    Pengurangan: -{selectedCategory.heartDeduction} Poin Hati (
                    {selectedCategory.severity})
                  </div>
                  <div className="mt-0.5 text-[#9D174D]/80">
                    {selectedCategory.description}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                Catatan Tambahan (Opsional)
              </label>
              <Input
                {...register("notes")}
                placeholder="Contoh: Kejadian saat jam pelajaran ke-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">
                <AlertTriangle className="h-4 w-4" />
                Simpan Pelanggaran
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
