"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { StudentAvatar } from "@/components/shared/student-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface TopViolationItem {
  studentId: string;
  studentName: string;
  className: string;
  count: number;
}

export function TopViolationsCard({ items }: { items: TopViolationItem[] }) {
  const maxCount = Math.max(1, ...items.map((i) => i.count));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <CardTitle>Siswa dengan Pelanggaran Terbanyak</CardTitle>
        </div>

        <Link
          href="/admin/discipline"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          Lihat Detail
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      <CardContent className="space-y-4">
        {items.slice(0, 4).map((item, idx) => {
          const widthPercent = Math.round((item.count / maxCount) * 100);
          return (
            <div
              key={item.studentId}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-2.5 sm:w-44">
                <span className="w-4 text-xs font-semibold text-[#64748B]">
                  {idx + 1}.
                </span>
                <StudentAvatar name={item.studentName} size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#1E293B]">
                    {item.studentName}
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    {item.className}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 items-center gap-3">
                <span className="w-12 shrink-0 text-right text-xs font-medium text-[#64748B]">
                  {item.count} kali
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#EC5B83] transition-all"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
