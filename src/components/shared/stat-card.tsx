import React from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type StatTone = "blue" | "green" | "pink" | "amber";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  tone: StatTone;
  badgeText?: string;
}

const TONE_STYLES: Record<
  StatTone,
  { iconBg: string; iconText: string; waveColor: string }
> = {
  blue: {
    iconBg: "bg-blue-50",
    iconText: "text-[#2563EB]",
    waveColor: "#DBEAFE",
  },
  green: {
    iconBg: "bg-emerald-50",
    iconText: "text-[#10B981]",
    waveColor: "#D1FAE5",
  },
  pink: {
    iconBg: "bg-pink-50",
    iconText: "text-[#EC5B83]",
    waveColor: "#FCE7F3",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconText: "text-[#F59E0B]",
    waveColor: "#FEF3C7",
  },
};

export function StatCard({
  title,
  value,
  icon,
  tone,
  badgeText,
}: StatCardProps) {
  const style = TONE_STYLES[tone];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_2px_10px_-3px_rgba(30,41,59,0.06)]">
      {/* Subtle decorative wave matching the mockup */}
      <svg
        className="pointer-events-none absolute -bottom-1 right-0 h-16 w-28 opacity-75"
        viewBox="0 0 120 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 64C34 40 58 50 82 28C98 14 110 8 120 4V64H12Z"
          fill={style.waveColor}
        />
      </svg>

      {badgeText && (
        <span className="absolute right-4 top-4 inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#10B981]">
          <ArrowUpRight className="h-3 w-3" />
          {badgeText}
        </span>
      )}

      <div className="relative flex items-center gap-4">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
            style.iconBg,
            style.iconText
          )}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-2xl font-bold tracking-tight text-[#1E293B]">
            {value}
          </div>
          <p className="truncate text-xs font-medium text-[#64748B]">{title}</p>
        </div>
      </div>
    </div>
  );
}
