"use client";

import Link from "next/link";
import { ChevronRight, Heart, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DISCIPLINE_CONFIG } from "@/lib/constants";

interface DisciplineOverviewCardProps {
  normalCount: number;
  attentionCount: number;
  counselingCount: number;
}

export function DisciplineOverviewCard({
  normalCount,
  attentionCount,
  counselingCount,
}: DisciplineOverviewCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-50 text-[#EC5B83]">
              <Heart className="h-4 w-4 fill-[#EC5B83]" />
            </div>
            <CardTitle>Status Poin Siswa</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 pt-1">
            {/* Large Pink Heart matching mockup */}
            <div className="flex flex-col items-center text-center">
              <div className="relative flex h-20 w-20 items-center justify-center">
                <Heart className="h-20 w-20 fill-[#EC5B83] text-[#EC5B83] drop-shadow-[0_6px_14px_rgba(236,91,131,0.3)]" />
                <span className="absolute text-2xl font-bold text-white">
                  {DISCIPLINE_CONFIG.MAX_HEARTS}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#1E293B]">
                Poin Tersedia
              </div>
              <div className="text-[11px] text-[#64748B]">
                Reset setiap awal minggu
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#64748B]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                  Normal
                </span>
                <span className="font-semibold text-[#1E293B]">
                  {normalCount} siswa
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#64748B]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                  Perlu Perhatian
                </span>
                <span className="font-semibold text-[#1E293B]">
                  {attentionCount} siswa
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#64748B]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                  Pembinaan
                </span>
                <span className="font-semibold text-[#1E293B]">
                  {counselingCount} siswa
                </span>
              </div>
            </div>
          </div>

          {/* Clickable Counseling Banner */}
          <Link
            href="/admin/counseling"
            className="flex items-center justify-between gap-3 rounded-xl bg-pink-50/90 px-3.5 py-3 text-xs font-medium text-[#9D174D] transition-colors hover:bg-pink-100/80"
          >
            <div className="flex items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-[#EC5B83]" />
              <span>
                <strong>{counselingCount} siswa</strong> masuk daftar pembinaan
                karena poin habis.
              </span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#EC5B83]" />
          </Link>
        </CardContent>
      </div>
    </Card>
  );
}
