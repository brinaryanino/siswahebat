import { cn, getAvatarColor, getInitials } from "@/lib/utils";

interface StudentAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-14 w-14 text-lg",
};

export function StudentAvatar({
  name,
  size = "sm",
  className,
}: StudentAvatarProps) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white",
        SIZE_CLASSES[size],
        getAvatarColor(name),
        className
      )}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}
