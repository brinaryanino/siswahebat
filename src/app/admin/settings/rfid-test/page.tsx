"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Radio, Trash2, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { PageHeader } from "@/components/shared/page-header";
import { RfidInputListener } from "@/components/shared/rfid-input-listener";
import { Badge } from "@/components/ui/badge";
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
import type { RfidScanMeta } from "@/hooks/useRfidKeyboard";

export default function RfidHardwareTestPage() {
  const [logs, setLogs] = useState<RfidScanMeta[]>([]);
  const [lastScan, setLastScan] = useState<RfidScanMeta | null>(null);

  const handleScan = (_uid: string, meta: RfidScanMeta) => {
    setLastScan(meta);
    setLogs((prev) => [meta, ...prev].slice(0, 15));
  };

  const handleInvalid = (_raw: string, meta: RfidScanMeta) => {
    setLastScan(meta);
    setLogs((prev) => [meta, ...prev].slice(0, 15));
  };

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Pengujian Perangkat USB RFID"
      greetingSubtitle="Panel diagnostik input keyboard wedge untuk Electron EL-125R04"
    >
      <PageHeader
        title="Hardware Testing Panel"
        description="Tempelkan kartu pada USB RFID reader untuk memverifikasi 10 digit UID, Enter suffix, dan validasi format."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLastScan(null);
                setLogs([]);
              }}
            >
              <Trash2 className="h-4 w-4" />
              Clear Log
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/settings">
                <ArrowLeft className="h-4 w-4" />
                Kembali
              </Link>
            </Button>
          </div>
        }
      />

      <RfidInputListener
        enabled={true}
        expectedLength={10}
        enterSuffix={true}
        scanTimeoutMs={150}
        duplicateProtectionMs={500}
        onScan={handleScan}
        onInvalidScan={handleInvalid}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-[#3B82F6]" />
              <CardTitle>Status Penerimaan Input</CardTitle>
            </div>
            <Badge variant={lastScan ? "success" : "default"}>
              {lastScan ? "Input Detected" : "Waiting for RFID Input"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs text-[#64748B]">Last Scan Received</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#1E293B]">
                {lastScan?.uid ?? "—"}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 p-3">
                <div className="text-xs text-[#64748B]">Jumlah Digit</div>
                <div className="mt-1 font-semibold text-[#1E293B]">
                  {lastScan ? `${lastScan.digitCount} digit` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <div className="text-xs text-[#64748B]">Enter Suffix</div>
                <div className="mt-1 font-semibold text-[#1E293B]">
                  {lastScan
                    ? lastScan.hasEnterSuffix
                      ? "Terdeteksi"
                      : "Tidak (Timeout)"
                    : "—"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-100 p-3">
                <div className="text-xs text-[#64748B]">Validasi Format</div>
                <div className="mt-1">
                  {lastScan ? (
                    lastScan.isValid ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Valid (10 Digit)
                      </Badge>
                    ) : (
                      <Badge variant="danger">
                        <XCircle className="h-3 w-3" />
                        Tidak Valid
                      </Badge>
                    )
                  ) : (
                    "—"
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-slate-100 p-3">
                <div className="text-xs text-[#64748B]">Waktu Diterima</div>
                <div className="mt-1 font-mono font-semibold text-[#1E293B]">
                  {lastScan?.receivedAt ?? "—"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Log Scan Terakhir ({logs.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>UID</TableHead>
                  <TableHead>Digit</TableHead>
                  <TableHead>Suffix</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-xs text-[#64748B]"
                    >
                      Waiting for RFID Input — tempelkan kartu pada reader atau
                      ketik 10 digit angka lalu tekan Enter.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log, i) => (
                    <TableRow key={`${log.receivedAt}-${i}`}>
                      <TableCell className="font-mono text-xs text-[#64748B]">
                        {log.receivedAt}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold">
                        {log.uid}
                      </TableCell>
                      <TableCell className="text-xs">{log.digitCount}</TableCell>
                      <TableCell className="text-xs">
                        {log.hasEnterSuffix ? "Enter" : "Timeout"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={log.isValid ? "success" : "danger"}>
                          {log.isValid ? "Valid" : "Invalid"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
