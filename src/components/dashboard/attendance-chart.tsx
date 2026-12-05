"use client";

import React, { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ATTENDANCE_TREND_30D,
  ATTENDANCE_TREND_3M,
  ATTENDANCE_TREND_7D,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type RangeKey = "7d" | "30d" | "3m";

interface AttendanceChartProps {
  todayPercentage: number;
  todayPresentCount: number;
  totalStudents: number;
}

export function AttendanceChart({
  todayPercentage,
  todayPresentCount,
  totalStudents,
}: AttendanceChartProps) {
  const [range, setRange] = useState<RangeKey>("7d");

  const data = useMemo(() => {
    const base =
      range === "7d"
        ? ATTENDANCE_TREND_7D
        : range === "30d"
        ? ATTENDANCE_TREND_30D
        : ATTENDANCE_TREND_3M;

    return base.map((point, index) =>
      index === base.length - 1
        ? {
            ...point,
            percentage: todayPercentage,
            presentCount: todayPresentCount,
            totalCount: totalStudents,
          }
        : point
    );
  }, [range, todayPercentage, todayPresentCount, totalStudents]);

  const latestPercentage = data[data.length - 1]?.percentage ?? todayPercentage;

  return (
    <Card className="h-full">
      <CardHeader className="flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <CardTitle>Statistik Kehadiran</CardTitle>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center rounded-full bg-[#2563EB] px-2.5 py-1 text-xs font-semibold text-white">
            Hari Ini: {latestPercentage}%
          </span>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
            {[
              { key: "7d" as const, label: "7 Hari" },
              { key: "30d" as const, label: "30 Hari" },
              { key: "3m" as const, label: "3 Bulan" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRange(item.key)}
                className={cn(
                  "rounded-lg px-2.5 py-1 transition-all cursor-pointer",
                  range === item.key
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-[#64748B] hover:text-[#1E293B]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 14, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
                dy={8}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.08)",
                }}
                formatter={(value) => [`${value}%`, "Kehadiran"]}
              />
              <Area
                type="monotone"
                dataKey="percentage"
                stroke="#2563EB"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#attendanceFill)"
                dot={{ r: 4, fill: "#FFFFFF", stroke: "#2563EB", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#2563EB", stroke: "#FFFFFF", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
