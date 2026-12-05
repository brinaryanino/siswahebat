"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Heart,
  LogIn,
  LogOut,
  Radio,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import {
  AttendanceStatusBadge,
  DisciplineStatusBadge,
} from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSchool } from "@/features/school-context";
import { ATTENDANCE_CONFIG, DISCIPLINE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getDisciplineStatus } from "@/services/discipline.service";
import type { RfidScanResult } from "@/types/attendance";

type KioskMode = "checkin" | "checkout" | "check_points";

const KIOSK_MODES: {
  key: KioskMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: "checkin",
    label: "Absen Datang",
    description: "Catat kehadiran masuk sekolah",
    icon: LogIn,
  },
  {
    key: "checkout",
    label: "Absen Pulang / Keluar",
    description: "Catat jam pulang siswa",
    icon: LogOut,
  },
  {
    key: "check_points",
    label: "Cek Poin / Hati",
    description: "Lihat sisa poin kedisiplinan",
    icon: Heart,
  },
];

export default function RfidKioskPage() {
  const { students, recordRfidTap } = useSchool();
  const [clock, setClock] = useState("07:12:45");
  const [dateLabel, setDateLabel] = useState("Jumat, 04 Desember 2026");
  const [kioskMode, setKioskMode] = useState<KioskMode>("checkin");
  const [scanResult, setScanResult] = useState<RfidScanResult | null>(null);
  const [simTime, setSimTime] = useState("07:10");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
      setDateLabel(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSimulateScan = (
    uid: string,
    overrideMode?: "auto" | "checkin" | "checkout" | "check_points"
  ) => {
    const res = recordRfidTap(uid, simTime, overrideMode ?? kioskMode);
    setScanResult(res);
  };

  const unScannedStudent =
    students.find((s) => s.id === "stu-20") ?? students[0];
  const alreadyScannedStudent =
    students.find((s) => s.id === "stu-03") ?? students[1];

  const activeModeMeta =
    KIOSK_MODES.find((m) => m.key === kioskMode) ?? KIOSK_MODES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#202D4D] via-[#1B2644] to-[#131C33] text-white flex flex-col">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src="/logo-mi.jpg"
            alt="Logo MI Al-Firdaus"
            className="h-11 w-11 rounded-2xl bg-white object-cover p-0.5 shadow-lg"
          />
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              {ATTENDANCE_CONFIG.SCHOOL_NAME}
            </h1>
            <p className="text-xs text-slate-300">
              Komplek Gempol Asri XII No. 4, Kota Bandung · Terminal Absensi RFID
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge className="bg-white/10 text-slate-200 border border-white/15">
            <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            Perangkat Simulasi Aktif
          </Badge>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/admin/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Kiosk Display */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-6 py-8">
        {/* Live Clock */}
        <div className="text-center">
          <div className="font-mono text-5xl font-bold tracking-wider sm:text-6xl">
            {clock}
          </div>
          <p className="mt-2 text-sm font-medium text-slate-300 sm:text-base">
            {dateLabel}
          </p>
        </div>

        {/* Mode Selector: Absen Datang | Absen Pulang / Keluar | Cek Poin / Hati */}
        <div
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          role="radiogroup"
          aria-label="Pilih mode pemindaian RFID"
        >
          {KIOSK_MODES.map((mode) => {
            const Icon = mode.icon;
            const isSelected = kioskMode === mode.key;
            return (
              <button
                key={mode.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  setKioskMode(mode.key);
                  setScanResult(null);
                }}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  isSelected
                    ? mode.key === "check_points"
                      ? "border-[#EC5B83] bg-[#EC5B83]/20 text-white shadow-lg"
                      : "border-[#3B82F6] bg-[#2563EB] text-white shadow-lg"
                    : "border-white/15 bg-white/8 text-slate-200 hover:bg-white/12"
                )}
              >
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-white/10 text-slate-300"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5",
                      mode.key === "check_points" && isSelected && "fill-white"
                    )}
                  />
                </div>
                <div>
                  <div className="text-sm font-bold">{mode.label}</div>
                  <div className="text-xs text-slate-200/80">
                    {mode.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Status Card */}
        <Card className="border-white/15 bg-white text-[#1E293B] shadow-2xl">
          <CardContent className="p-8 sm:p-10">
            {!scanResult && (
              <div className="flex flex-col items-center py-6 text-center">
                <div
                  className={cn(
                    "mb-5 flex h-24 w-24 items-center justify-center rounded-3xl",
                    kioskMode === "check_points"
                      ? "bg-pink-50 text-[#EC5B83]"
                      : "bg-blue-50 text-[#2563EB]"
                  )}
                >
                  {kioskMode === "check_points" ? (
                    <Heart className="h-12 w-12 fill-[#EC5B83]" />
                  ) : (
                    <CreditCard className="h-12 w-12" />
                  )}
                </div>
                <Badge
                  variant={kioskMode === "check_points" ? "heart" : "default"}
                  className="mb-3 px-3 py-1 text-xs"
                >
                  Mode Aktif: {activeModeMeta.label} · Menunggu Pemindaian
                </Badge>
                <h2 className="text-2xl font-bold sm:text-3xl">
                  Tempelkan Kartu RFID Anda
                </h2>
                <p className="mt-2 max-w-md text-sm text-[#64748B]">
                  {kioskMode === "check_points"
                    ? "Tempelkan kartu RFID untuk melihat sisa poin 5 hati dan status kedisiplinan Anda."
                    : kioskMode === "checkout"
                    ? "Tempelkan kartu RFID untuk mencatat jam pulang / keluar sekolah."
                    : "Tempelkan kartu RFID untuk mencatat kehadiran masuk sekolah."}
                </p>
              </div>
            )}

            {scanResult &&
              (scanResult.outcome === "success_in" ||
                scanResult.outcome === "success_out") && (
                <div className="flex flex-col items-center gap-5 py-4 text-center sm:flex-row sm:text-left">
                  <StudentAvatar
                    name={scanResult.studentName ?? "Siswa"}
                    size="lg"
                    className="h-24 w-24 text-2xl"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981]">
                      <CheckCircle2 className="h-4 w-4" />
                      {scanResult.message}
                    </div>
                    <h2 className="text-2xl font-bold text-[#1E293B] sm:text-3xl">
                      {scanResult.studentName}
                    </h2>
                    <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-[#64748B] sm:justify-start">
                      <span>Kelas {scanResult.className}</span>
                      <span>·</span>
                      <span className="font-mono">
                        Waktu: {scanResult.timestamp} WIB
                      </span>
                      {scanResult.status && (
                        <AttendanceStatusBadge status={scanResult.status} />
                      )}
                    </div>
                  </div>
                </div>
              )}

            {scanResult && scanResult.outcome === "check_points" && (
              <div className="flex flex-col items-center gap-6 py-4 text-center sm:flex-row sm:text-left">
                <StudentAvatar
                  name={scanResult.studentName ?? "Siswa"}
                  size="lg"
                  className="h-24 w-24 text-2xl"
                />
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <Badge variant="heart">{scanResult.message}</Badge>
                    <DisciplineStatusBadge
                      status={getDisciplineStatus(scanResult.hearts ?? 0)}
                    />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-[#1E293B] sm:text-3xl">
                      {scanResult.studentName}
                    </h2>
                    <p className="text-sm text-[#64748B]">
                      Kelas {scanResult.className} · Sisa{" "}
                      <strong>
                        {scanResult.hearts ?? 0} dari{" "}
                        {DISCIPLINE_CONFIG.MAX_HEARTS} hati
                      </strong>
                    </p>
                  </div>
                  <div className="flex justify-center sm:justify-start">
                    <HeartIndicator
                      hearts={scanResult.hearts ?? 0}
                      size="lg"
                    />
                  </div>
                </div>
              </div>
            )}

            {scanResult && scanResult.outcome === "duplicate" && (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-[#F59E0B]">
                  <AlertCircle className="h-10 w-10" />
                </div>
                <Badge variant="warning" className="mb-2">
                  Absensi Sudah Tercatat
                </Badge>
                <h2 className="text-xl font-bold text-[#1E293B] sm:text-2xl">
                  {scanResult.studentName} ({scanResult.className})
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                  {scanResult.message}
                </p>
              </div>
            )}

            {scanResult && scanResult.outcome === "unregistered" && (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-[#EF4444]">
                  <XCircle className="h-10 w-10" />
                </div>
                <Badge variant="danger" className="mb-2">
                  Kartu Tidak Dikenali
                </Badge>
                <h2 className="text-xl font-bold text-[#1E293B] sm:text-2xl">
                  UID: {scanResult.rfidUid}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                  {scanResult.message}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Interactive Simulation Controls */}
        <div className="rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Panel Simulasi Pemindaian RFID ({activeModeMeta.label})
              </h3>
              <p className="text-xs text-slate-300">
                Klik tombol di bawah untuk mensimulasikan tap kartu siswa sesuai
                mode yang sedang dipilih.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-300">Jam Simulasi:</label>
              <input
                type="time"
                value={simTime}
                onChange={(e) => setSimTime(e.target.value)}
                className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white"
              />
              {scanResult && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setScanResult(null)}
                  className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Layar
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <Button
              onClick={() => handleSimulateScan(unScannedStudent.rfidUid)}
              className="justify-start bg-emerald-600 hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Tap Kartu ({unScannedStudent.name})
              </span>
            </Button>

            <Button
              onClick={() => handleSimulateScan(alreadyScannedStudent.rfidUid)}
              className="justify-start bg-[#2563EB] hover:bg-[#1D4ED8]"
            >
              <CreditCard className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Tap Kartu ({alreadyScannedStudent.name})
              </span>
            </Button>

            <Button
              onClick={() =>
                handleSimulateScan(alreadyScannedStudent.rfidUid, "check_points")
              }
              className="justify-start bg-[#EC5B83] hover:bg-[#DB2777]"
            >
              <Heart className="h-4 w-4 shrink-0 fill-white" />
              <span className="truncate">
                Cek Hati ({alreadyScannedStudent.name})
              </span>
            </Button>

            <Button
              onClick={() => handleSimulateScan("RF-UNKNOWN-999")}
              className="justify-start bg-red-600 hover:bg-red-700"
            >
              <XCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">Kartu Tidak Terdaftar</span>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
