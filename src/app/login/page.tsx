"use client";

import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Radio,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const PORTALS = [
  {
    title: "Admin Dashboard",
    description:
      "Kelola data siswa, kelas, absensi RFID, poin 5 hati, pembinaan, dan laporan sekolah.",
    href: "/admin/dashboard",
    icon: ShieldCheck,
    badge: "Administrator",
    tone: "bg-blue-50 text-[#2563EB]",
  },
  {
    title: "Teacher Dashboard",
    description:
      "Pantau aktivitas kelas VII A, daftar siswa, absensi harian, dan catat pelanggaran.",
    href: "/teacher/dashboard",
    icon: UserCheck,
    badge: "Wali Kelas",
    tone: "bg-emerald-50 text-[#10B981]",
  },
  {
    title: "Student Portal",
    description:
      "Lihat status 5 hati mingguan, riwayat absensi pribadi, kedisiplinan, dan pengumuman.",
    href: "/student/dashboard",
    icon: Users,
    badge: "Siswa",
    tone: "bg-pink-50 text-[#EC5B83]",
  },
  {
    title: "RFID Attendance Kiosk",
    description:
      "Simulasi terminal pemindaian kartu RFID di gerbang sekolah (datang, pulang, gagal, ganda).",
    href: "/rfid/kiosk",
    icon: Radio,
    badge: "Perangkat Kiosk",
    tone: "bg-amber-50 text-[#F59E0B]",
  },
];

export default function LoginPortalPage() {
  return (
    <div className="min-h-screen bg-[#F5F6FC] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-3">
          <img
            src="/logo-mi.jpg"
            alt="Logo MI Al-Firdaus"
            className="mx-auto h-16 w-16 rounded-2xl bg-white object-cover p-1 shadow-lg ring-1 ring-slate-200"
          />
          <Badge variant="default">MI Al-Firdaus · Prototype Frontend</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Siswa Hebat – MI Al-Firdaus
          </h1>
          <p className="mx-auto max-w-xl text-xs text-[#64748B]">
            Komplek Gempol Asri XII No. 4, Kota Bandung · Jln. Rancamalang Baru
            No. 40, Kab. Bandung
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PORTALS.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link key={portal.href} href={portal.href} className="group block">
                <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-[#2563EB]/40 group-hover:shadow-md">
                  <CardContent className="flex h-full flex-col justify-between gap-4 pt-6">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${portal.tone}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge variant="neutral">{portal.badge}</Badge>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#1E293B] group-hover:text-[#2563EB]">
                        {portal.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {portal.description}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                      Masuk ke {portal.title}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
