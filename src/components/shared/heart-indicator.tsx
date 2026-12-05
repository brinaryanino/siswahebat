import { Heart } from "lucide-react";
import { DISCIPLINE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface HeartIndicatorProps {
  hearts: number;
  maxHearts?: number;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  className?: string;
}

const ICON_SIZES = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export function HeartIndicator({
  hearts,
  maxHearts = DISCIPLINE_CONFIG.MAX_HEARTS,
  size = "md",
  showCount = true,
  className,
}: HeartIndicatorProps) {
  const clamped = Math.max(0, Math.min(hearts, maxHearts));

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`${clamped} dari ${maxHearts} poin hati`}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxHearts }).map((_, idx) => {
          const filled = idx < clamped;
          return (
            <Heart
              key={idx}
              className={cn(
                ICON_SIZES[size],
                filled
                  ? "fill-[#EC5B83] text-[#EC5B83]"
                  : "fill-slate-100 text-slate-300"
              )}
            />
          );
        })}
      </div>
      {showCount && (
        <span className="text-xs font-medium text-[#64748B]">
          {clamped}/{maxHearts}
        </span>
      )}
    </div>
  );
}
