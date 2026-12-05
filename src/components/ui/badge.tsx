import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-blue-50 text-[#2563EB]",
        success: "bg-emerald-50 text-[#10B981]",
        warning: "bg-amber-50 text-[#D97706]",
        danger: "bg-red-50 text-[#EF4444]",
        heart: "bg-pink-50 text-[#EC5B83]",
        neutral: "bg-slate-100 text-[#64748B]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
