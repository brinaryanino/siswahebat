"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Heart,
  Loader2,
  LogIn,
  LogOut,
  Radio,
  RotateCcw,
  ServerCrash,
  WifiOff,
  XCircle,
} from "lucide-react";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { RfidInputListener } from "@/components/shared/rfid-input-listener";
import {
  AttendanceStatusBadge,
  DisciplineStatusBadge,
} from "@/components/shared/status-badge";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSchool } from "@/features/school-context";
import type { RfidScanMeta } from "@/hooks/useRfidKeyboard";
import { ATTENDANCE_CONFIG, DISCIPLINE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getDisciplineStatus } from "@/services/discipline.service";
import type { RfidScanResult } from "@/types/attendance";

type KioskMode = "checkin" | "checkout" | "check_points";

type KioskDisplayStatus =
  | "Ready to Scan"
  | "Waiting for Card"
  | "Card Detected"
  | "Processing"
  | "Attendance Success"
  | "Unknown Card"
  | "Duplicate Scan"
  | "Invalid Card"
  | "Server Error";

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
  const [dateLabel, setDateLabel] = useState("Sabtu, 05 Desember 2026");
  const [kioskMode, setKioskMode] = useState<KioskMode>("checkin");
  const [kioskStatus, setKioskStatus] =
    useState<KioskDisplayStatus>("Ready to Scan");
  const [scanResult, setScanResult] = useState<RfidScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSimulation, setShowSimulation] = useState(false);
  const [manualUid, setManualUid] = useState("");
  const [simTime, setSimTime] = useState("07:10");

  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleAutoReset = useCallback(() => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setScanResult(null);
      setErrorMessage(null);
      setKioskStatus("Ready to Scan");
    }, 4500);
  }, []);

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
    return () => {
      clearInterval(timer);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleHardwareScan = useCallback(
    async (uid: string, meta: RfidScanMeta) => {
      setErrorMessage(null);
      setKioskStatus("Processing");

      try {
        const res = await fetch("/api/attendance/rfid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ card_uid: uid, mode: kioskMode }),
        });

        const data = (await res.json()) as {
          success: boolean;
          code?: string;
          message?: string;
        };

        if (!res.ok && res.status >= 500) {
          setKioskStatus("Server Error");
          setErrorMessage(data.message ?? "Server error saat memproses RFID.");
          setScanResult(null);
          scheduleAutoReset();
          return;
        }

        if (data.code === "DUPLICATE_SCAN") {
          setKioskStatus("Duplicate Scan");
          setScanResult({
            outcome: "duplicate",
            rfidUid: uid,
            timestamp: meta.receivedAt,
            message: data.message ?? "Scan duplikat terdeteksi.",
          });
          scheduleAutoReset();
          return;
        }

        if (data.code === "INVALID_CARD") {
          setKioskStatus("Invalid Card");
          setErrorMessage(data.message ?? "Format kartu tidak valid.");
          setScanResult(null);
          scheduleAutoReset();
          return;
        }

        // Sync with local prototype store
        const localRes = recordRfidTap(uid, undefined, kioskMode);
        setScanResult(localRes);

        if (localRes.outcome === "unregistered") {
          setKioskStatus("Unknown Card");
        } else if (localRes.outcome === "duplicate") {
          setKioskStatus("Duplicate Scan");
        } else {
          setKioskStatus("Attendance Success");
        }
        scheduleAutoReset();
      } catch {
        setKioskStatus("Server Error");
        setErrorMessage(
          "Koneksi internet atau server terputus. Silakan coba tap ulang."
        );
        setScanResult(null);
        scheduleAutoReset();
      }
    },
    [kioskMode, recordRfidTap, scheduleAutoReset]
  );

  const handleInvalidHardwareScan = useCallback(
    (_raw: string, meta: RfidScanMeta) => {
      setKioskStatus("Invalid Card");
      setErrorMessage(meta.error ?? "UID kartu harus 10 digit angka.");
      setScanResult(null);
      scheduleAutoReset();
    },
    [scheduleAutoReset]
  );

  const handleSimulateScan = (
    uid: string,
    overrideMode?: "auto" | "checkin" | "checkout" | "check_points"
  ) => {
    setErrorMessage(null);
    const res = recordRfidTap(uid, simTime, overrideMode ?? kioskMode);
    setScanResult(res);
    if (res.outcome === "unregistered") setKioskStatus("Unknown Card");
    else if (res.outcome === "duplicate") setKioskStatus("Duplicate Scan");
    else setKioskStatus("Attendance Success");
    scheduleAutoReset();
  };

  const unScannedStudent =
    students.find((s) => s.id === "stu-20") ?? students[0];
  const alreadyScannedStudent =
    students.find((s) => s.id === "stu-03") ?? students[1];
  const activeModeMeta =
    KIOSK_MODES.find((m) => m.key === kioskMode) ?? KIOSK_MODES[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#1B2F6E] to-[#131C33] text-white flex flex-col">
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
            <p className="text-xs text-slate-200/80">
              Komplek Gempol Asri XII No. 4, Kota Bandung · Terminal Absensi RFID
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge className="bg-white/10 text-slate-200 border border-white/15">
            <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
            USB HID Reader: {kioskStatus}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSimulation((prev) => !prev)}
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            {showSimulation ? "Tutup Simulasi" : "Mode Simulasi"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/admin/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
          </Button>
        </div>
      </header>

      {/* Dedicated USB HID Keyboard Wedge Listener (disabled when Simulation panel is open) */}
      <div className="px-6 pt-2 text-center">
        <RfidInputListener
          enabled={!showSimulation}
          expectedLength={10}
          enterSuffix={true}
          scanTimeoutMs={150}
          duplicateProtectionMs={3000}
          onScan={handleHardwareScan}
          onInvalidScan={handleInvalidHardwareScan}
        />
      </div>

      {/* Main Kiosk Display */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-6 py-6">
        {/* Live Clock */}
        <div className="text-center">
          <div className="font-mono text-5xl font-bold tracking-wider sm:text-6xl">
            {clock}
          </div>
          <p className="mt-2 text-sm font-medium text-slate-200/90 sm:text-base">
            {dateLabel}
          </p>
        </div>

        {/* Mode Selector */}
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
                  setErrorMessage(null);
                  setKioskStatus("Ready to Scan");
                }}
                className={cn(
                  "flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  isSelected
                    ? mode.key === "check_points"
                      ? "border-[#FF5C8A] bg-[#FF5C8A]/25 text-white shadow-lg"
                      : "border-[#3B82F6] bg-[#3B82F6] text-white shadow-lg"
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
            {kioskStatus === "Processing" && (
              <div className="flex flex-col items-center py-6 text-center">
                <Loader2 className="mb-4 h-16 w-16 animate-spin text-[#3B82F6]" />
                <h2 className="text-xl font-bold">Memproses Kartu RFID...</h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  Mohon tunggu sebentar, sedang memvalidasi data ke server.
                </p>
              </div>
            )}

            {kioskStatus === "Server Error" && (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-[#F43F5E]">
                  <ServerCrash className="h-10 w-10" />
                </div>
                <Badge variant="danger" className="mb-2">
                  <WifiOff className="h-3 w-3" />
                  Server / Koneksi Error
                </Badge>
                <h2 className="text-xl font-bold text-[#1E293B]">
                  Gagal Mencatat Absensi
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                  {errorMessage}
                </p>
              </div>
            )}

            {kioskStatus === "Invalid Card" && (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-[#FBBF24]">
                  <AlertCircle className="h-10 w-10" />
                </div>
                <Badge variant="warning" className="mb-2">
                  Invalid Card
                </Badge>
                <h2 className="text-xl font-bold text-[#1E293B]">
                  Format Kartu Tidak Valid
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                  {errorMessage}
                </p>
              </div>
            )}

            {!scanResult &&
              kioskStatus !== "Processing" &&
              kioskStatus !== "Server Error" &&
              kioskStatus !== "Invalid Card" && (
                <div className="flex flex-col items-center py-6 text-center">
                  <div
                    className={cn(
                      "mb-5 flex h-24 w-24 items-center justify-center rounded-3xl",
                      kioskMode === "check_points"
                        ? "bg-pink-50 text-[#FF5C8A]"
                        : "bg-blue-50 text-[#3B82F6]"
                    )}
                  >
                    {kioskMode === "check_points" ? (
                      <Heart className="h-12 w-12 fill-[#FF5C8A]" />
                    ) : (
                      <CreditCard className="h-12 w-12" />
                    )}
                  </div>
                  <Badge
                    variant={kioskMode === "check_points" ? "heart" : "default"}
                    className="mb-3 px-3 py-1 text-xs"
                  >
                    {kioskStatus} · {activeModeMeta.label}
                  </Badge>
                  <h2 className="text-2xl font-bold sm:text-3xl">
                    Tempelkan Kartu RFID Anda
                  </h2>
                  <p className="mt-2 max-w-md text-sm text-[#64748B]">
                    Siap menerima 10 digit UID dari Electron EL-125R04 USB
                    Reader.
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
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#22C55E]">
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
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-[#FBBF24]">
                  <AlertCircle className="h-10 w-10" />
                </div>
                <Badge variant="warning" className="mb-2">
                  Duplicate Scan
                </Badge>
                <h2 className="text-xl font-bold text-[#1E293B] sm:text-2xl">
                  {scanResult.studentName ?? scanResult.rfidUid}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                  {scanResult.message}
                </p>
              </div>
            )}

            {scanResult && scanResult.outcome === "unregistered" && (
              <div className="flex flex-col items-center py-4 text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-[#F43F5E]">
                  <XCircle className="h-10 w-10" />
                </div>
                <Badge variant="danger" className="mb-2">
                  Unknown Card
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

        {/* Separated Simulation Mode Panel (Development Only) */}
        {showSimulation && (
          <div className="rounded-2xl border border-amber-400/30 bg-white/10 p-5 backdrop-blur-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-amber-200">
                  Mode Simulasi Development (Terpisah dari Hardware)
                </h3>
                <p className="text-xs text-slate-300">
                  Gunakan input manual 10 digit atau tombol cepat di bawah untuk
                  menguji skenario tanpa reader fisik.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={simTime}
                  onChange={(e) => setSimTime(e.target.value)}
                  className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs text-white"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setScanResult(null);
                    setErrorMessage(null);
                    setKioskStatus("Ready to Scan");
                  }}
                  className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </div>

            <div className="mb-3 flex gap-2">
              <Input
                value={manualUid}
                onChange={(e) => setManualUid(e.target.value)}
                placeholder="Masukkan 10 digit UID manual (contoh: 1234567890)"
                maxLength={10}
                className="bg-white/95 text-[#1E293B]"
              />
              <Button
                onClick={() => {
                  if (!/^\d{10}$/.test(manualUid.trim())) {
                    setKioskStatus("Invalid Card");
                    setErrorMessage("UID simulasi harus 10 digit angka.");
                    setScanResult(null);
                    return;
                  }
                  handleSimulateScan(manualUid.trim());
                }}
              >
                Simulasi Scan
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <Button
                onClick={() => handleSimulateScan(unScannedStudent.rfidUid)}
                className="justify-start bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  Terdaftar ({unScannedStudent.name})
                </span>
              </Button>
              <Button
                onClick={() =>
                  handleSimulateScan(alreadyScannedStudent.rfidUid)
                }
                className="justify-start bg-[#3B82F6] hover:bg-blue-700"
              >
                <CreditCard className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  Duplikat ({alreadyScannedStudent.name})
                </span>
              </Button>
              <Button
                onClick={() =>
                  handleSimulateScan(
                    alreadyScannedStudent.rfidUid,
                    "check_points"
                  )
                }
                className="justify-start bg-[#FF5C8A] hover:bg-pink-600"
              >
                <Heart className="h-4 w-4 shrink-0 fill-white" />
                <span className="truncate">
                  Cek Hati ({alreadyScannedStudent.name})
                </span>
              </Button>
              <Button
                onClick={() => handleSimulateScan("9999999999")}
                className="justify-start bg-rose-600 hover:bg-rose-700"
              >
                <XCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">Kartu Tidak Dikenal</span>
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
