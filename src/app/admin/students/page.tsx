"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreditCard,
  Eye,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterDropdown } from "@/components/shared/filter-dropdown";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { RfidInputListener } from "@/components/shared/rfid-input-listener";
import { SearchInput } from "@/components/shared/search-input";
import { DisciplineStatusBadge } from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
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
import { getDisciplineStatus } from "@/services/discipline.service";
import { filterStudents } from "@/services/student.service";
import type { SchoolClass, Student } from "@/types/student";

const studentFormSchema = z.object({
  nis: z.string().min(4, "NIS minimal 4 karakter"),
  name: z.string().min(3, "Nama siswa minimal 3 karakter"),
  classId: z.string().min(1, "Pilih kelas"),
  gender: z.enum(["L", "P"]),
  rfidUid: z.string().min(4, "UID RFID minimal 4 karakter"),
  parentPhone: z.string().min(8, "Nomor telepon tidak valid"),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
});

type StudentFormValues = z.infer<typeof studentFormSchema>;

export default function AdminStudentsPage() {
  const { students, classes, addStudent, updateStudent, deleteStudent } =
    useSchool();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [detailStudent, setDetailStudent] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [selectedClass, setSelectedClass] = useState<SchoolClass | null>(null);
  const [rfidModalStudent, setRfidModalStudent] = useState<Student | null>(null);
  const [rfidInputUid, setRfidInputUid] = useState("");
  const [rfidError, setRfidError] = useState<string | null>(null);

  const filteredStudents = useMemo(
    () => filterStudents(students, search, classFilter),
    [students, search, classFilter]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      nis: "",
      name: "",
      classId: classes[0]?.id ?? "cls-7a",
      gender: "L",
      rfidUid: "",
      parentPhone: "",
      address: "",
    },
  });

  const openAddDialog = () => {
    setEditingStudent(null);
    reset({
      nis: `202607${String(students.length + 1).padStart(2, "0")}`,
      name: "",
      classId: classes[0]?.id ?? "cls-7a",
      gender: "L",
      rfidUid: `RF-${1021 + students.length}-X`,
      parentPhone: "0812-",
      address: "",
    });
    setFormOpen(true);
  };

  const openEditDialog = (student: Student) => {
    setEditingStudent(student);
    reset({
      nis: student.nis,
      name: student.name,
      classId: student.classId,
      gender: student.gender,
      rfidUid: student.rfidUid,
      parentPhone: student.parentPhone,
      address: student.address,
    });
    setFormOpen(true);
  };

  const onSubmit = (values: StudentFormValues) => {
    const cls = classes.find((c) => c.id === values.classId);
    const payload = {
      ...values,
      className: cls?.name ?? "VII A",
    };

    if (editingStudent) {
      updateStudent(editingStudent.id, payload);
      toast.success(`Data siswa ${values.name} berhasil diperbarui.`);
    } else {
      addStudent(payload);
      toast.success(`Siswa ${values.name} berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  const classOptions = useMemo(
    () => [
      { label: "Semua Kelas", value: "all" },
      ...classes.map((c) => ({ label: `Kelas ${c.name}`, value: c.id })),
    ],
    [classes]
  );

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Data Siswa & Kelas"
      greetingSubtitle="Kelola daftar siswa, kartu RFID, dan pembagian kelas"
    >
      <PageHeader
        title="Manajemen Siswa & Kelas"
        description={`Menampilkan ${students.length} siswa aktif di ${classes.length} kelas.`}
        action={
          <Button onClick={openAddDialog}>
            <Plus className="h-4 w-4" />
            Tambah Siswa
          </Button>
        }
      />

      <Tabs defaultValue="students">
        <TabsList>
          <TabsTrigger value="students">Daftar Siswa</TabsTrigger>
          <TabsTrigger value="classes">Data Kelas</TabsTrigger>
        </TabsList>

        {/* Tab 1: Student List */}
        <TabsContent value="students">
          <Card>
            <CardHeader className="flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari nama, NIS, atau UID RFID..."
                className="sm:w-72"
              />
              <FilterDropdown
                label="Filter kelas"
                value={classFilter}
                onChange={setClassFilter}
                options={classOptions}
                className="sm:w-44"
              />
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <EmptyState
                  title="Tidak ada siswa ditemukan"
                  description="Coba ubah kata kunci pencarian atau filter kelas."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Siswa</TableHead>
                      <TableHead>NIS</TableHead>
                      <TableHead>Kelas</TableHead>
                      <TableHead>Kartu RFID</TableHead>
                      <TableHead>Poin Hati</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <StudentAvatar name={student.name} size="sm" />
                            <div>
                              <div className="font-medium text-[#1E293B]">
                                {student.name}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {student.gender === "L" ? "Laki-laki" : "Perempuan"}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#64748B]">
                          {student.nis}
                        </TableCell>
                        <TableCell>
                          <Badge variant="neutral">{student.className}</Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#64748B]">
                          {student.rfidUid}
                        </TableCell>
                        <TableCell>
                          <HeartIndicator hearts={student.hearts} size="sm" />
                        </TableCell>
                        <TableCell>
                          <DisciplineStatusBadge
                            status={getDisciplineStatus(student.hearts)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDetailStudent(student)}
                              aria-label={`Lihat detail ${student.name}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(student)}
                              aria-label={`Edit ${student.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:bg-red-50 hover:text-red-600"
                              onClick={() => setDeleteTarget(student)}
                              aria-label={`Hapus ${student.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Class Management */}
        <TabsContent value="classes">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {classes.map((cls) => {
              const memberCount = students.filter(
                (s) => s.classId === cls.id
              ).length;
              return (
                <Card key={cls.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div>
                      <Badge variant="default" className="mb-1.5">
                        Tingkat {cls.grade}
                      </Badge>
                      <CardTitle className="text-lg">Kelas {cls.name}</CardTitle>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                      <Users className="h-5 w-5" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="space-y-1 text-xs text-[#64748B]">
                      <div>
                        Wali Kelas:{" "}
                        <strong className="text-[#1E293B]">
                          {cls.homeroomTeacher}
                        </strong>
                      </div>
                      <div>
                        Ruangan:{" "}
                        <strong className="text-[#1E293B]">{cls.room}</strong>
                      </div>
                      <div>
                        Jumlah Siswa:{" "}
                        <strong className="text-[#1E293B]">
                          {memberCount} / {cls.capacity} siswa
                        </strong>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setSelectedClass(cls)}
                    >
                      Lihat Anggota Kelas
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add / Edit Student Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingStudent ? "Edit Data Siswa" : "Tambah Siswa Baru"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi siswa dan nomor kartu RFID untuk simulasi absensi.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  NIS
                </label>
                <Input {...register("nis")} placeholder="20260721" />
                {errors.nis && (
                  <p className="text-xs text-[#EF4444]">{errors.nis.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  UID Kartu RFID
                </label>
                <Input {...register("rfidUid")} placeholder="RF-1021-X" />
                {errors.rfidUid && (
                  <p className="text-xs text-[#EF4444]">
                    {errors.rfidUid.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                Nama Lengkap
              </label>
              <Input {...register("name")} placeholder="Contoh: Budi Santoso" />
              {errors.name && (
                <p className="text-xs text-[#EF4444]">{errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  Kelas
                </label>
                <select
                  {...register("classId")}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#1E293B]">
                  Jenis Kelamin
                </label>
                <select
                  {...register("gender")}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E293B]"
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                No. HP Orang Tua
              </label>
              <Input {...register("parentPhone")} placeholder="0812-xxxx-xxxx" />
              {errors.parentPhone && (
                <p className="text-xs text-[#EF4444]">
                  {errors.parentPhone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#1E293B]">
                Alamat
              </label>
              <Input {...register("address")} placeholder="Jl. Merdeka No. 1" />
              {errors.address && (
                <p className="text-xs text-[#EF4444]">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">
                {editingStudent ? "Simpan Perubahan" : "Tambah Siswa"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Student Detail Dialog */}
      <Dialog
        open={Boolean(detailStudent)}
        onOpenChange={(open) => !open && setDetailStudent(null)}
      >
        <DialogContent>
          {detailStudent && (
            <>
              <DialogHeader>
                <DialogTitle>Detail Siswa</DialogTitle>
                <DialogDescription>
                  Informasi profil, kartu RFID, dan status kedisiplinan siswa.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                  <StudentAvatar name={detailStudent.name} size="lg" />
                  <div>
                    <h4 className="text-base font-bold text-[#1E293B]">
                      {detailStudent.name}
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      NIS: {detailStudent.nis} · Kelas {detailStudent.className}
                    </p>
                    <div className="mt-2">
                      <HeartIndicator hearts={detailStudent.hearts} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                      <CreditCard className="h-3.5 w-3.5" />
                      UID RFID
                    </div>
                    <div className="mt-1 font-mono font-semibold text-[#1E293B]">
                      {detailStudent.rfidUid}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-3">
                    <div className="text-xs text-[#64748B]">HP Orang Tua</div>
                    <div className="mt-1 font-semibold text-[#1E293B]">
                      {detailStudent.parentPhone}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-100 p-3 text-sm">
                  <div className="text-xs text-[#64748B]">Alamat</div>
                  <div className="mt-1 text-[#1E293B]">
                    {detailStudent.address}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => {
                      setRfidModalStudent(detailStudent);
                      setRfidInputUid(detailStudent.rfidUid);
                      setRfidError(null);
                      setDetailStudent(null);
                    }}
                  >
                    <CreditCard className="h-4 w-4" />
                    Daftarkan Kartu RFID
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Class Members Dialog */}
      <Dialog
        open={Boolean(selectedClass)}
        onOpenChange={(open) => !open && setSelectedClass(null)}
      >
        <DialogContent>
          {selectedClass && (
            <>
              <DialogHeader>
                <DialogTitle>Anggota Kelas {selectedClass.name}</DialogTitle>
                <DialogDescription>
                  Wali Kelas: {selectedClass.homeroomTeacher} ·{" "}
                  {selectedClass.room}
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {students
                  .filter((s) => s.classId === selectedClass.id)
                  .map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar name={member.name} size="sm" />
                        <div>
                          <div className="text-sm font-medium text-[#1E293B]">
                            {member.name}
                          </div>
                          <div className="text-xs text-[#64748B]">
                            NIS {member.nis}
                          </div>
                        </div>
                      </div>
                      <HeartIndicator hearts={member.hearts} size="sm" />
                    </div>
                  ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* RFID Card Registration Modal */}
      <Dialog
        open={Boolean(rfidModalStudent)}
        onOpenChange={(open) => !open && setRfidModalStudent(null)}
      >
        <DialogContent>
          {rfidModalStudent && (
            <>
              <DialogHeader>
                <DialogTitle>Daftarkan Kartu RFID</DialogTitle>
                <DialogDescription>
                  Tempelkan kartu RFID baru pada USB Reader untuk{" "}
                  <strong>{rfidModalStudent.name}</strong> ({rfidModalStudent.className}),
                  atau ketik 10 digit UID secara manual.
                </DialogDescription>
              </DialogHeader>

              <RfidInputListener
                enabled={Boolean(rfidModalStudent)}
                expectedLength={10}
                onScan={(uid) => {
                  setRfidInputUid(uid);
                  setRfidError(null);
                  toast.info(`Kartu terdeteksi: ${uid}`);
                }}
                onInvalidScan={(_raw, meta) => {
                  setRfidError(meta.error ?? "UID harus 10 digit angka.");
                }}
              />

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#1E293B]">
                    UID Kartu RFID (10 Digit Angka)
                  </label>
                  <Input
                    value={rfidInputUid}
                    onChange={(e) => {
                      setRfidInputUid(e.target.value);
                      setRfidError(null);
                    }}
                    placeholder="Contoh: 1234567890"
                    maxLength={10}
                    className="font-mono"
                  />
                  {rfidError && (
                    <p className="text-xs text-[#F43F5E]">{rfidError}</p>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRfidModalStudent(null)}
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    onClick={async () => {
                      const cleanUid = rfidInputUid.trim();
                      if (!/^\d{10}$/.test(cleanUid)) {
                        setRfidError("UID wajib 10 digit angka (0-9).");
                        return;
                      }
                      const duplicateOwner = students.find(
                        (s) =>
                          s.id !== rfidModalStudent.id &&
                          s.rfidUid === cleanUid
                      );
                      if (duplicateOwner) {
                        setRfidError(
                          `Kartu sudah terdaftar atas nama ${duplicateOwner.name} (${duplicateOwner.className}).`
                        );
                        return;
                      }

                      const res = await fetch("/api/rfid/cards", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          "x-admin-role": "admin",
                        },
                        body: JSON.stringify({
                          student_id: rfidModalStudent.id,
                          card_uid: cleanUid,
                        }),
                      });

                      if (!res.ok) {
                        const err = (await res.json()) as { message?: string };
                        setRfidError(err.message ?? "Gagal menyimpan kartu.");
                        return;
                      }

                      updateStudent(rfidModalStudent.id, {
                        nis: rfidModalStudent.nis,
                        name: rfidModalStudent.name,
                        classId: rfidModalStudent.classId,
                        className: rfidModalStudent.className,
                        gender: rfidModalStudent.gender,
                        rfidUid: cleanUid,
                        parentPhone: rfidModalStudent.parentPhone,
                        address: rfidModalStudent.address,
                      });
                      toast.success(
                        `Kartu ${cleanUid} berhasil didaftarkan untuk ${rfidModalStudent.name}.`
                      );
                      setRfidModalStudent(null);
                    }}
                  >
                    Simpan Kartu RFID
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Data Siswa?"
        description={`Apakah Anda yakin ingin menghapus ${deleteTarget?.name ?? ""} dari data simulasi?`}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudent(deleteTarget.id);
            toast.success(`Siswa ${deleteTarget.name} telah dihapus.`);
          }
        }}
      />
    </DashboardLayout>
  );
}
