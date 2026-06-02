import type { LucideIcon } from "lucide-react";
import { ArrowDown, ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardVariant = "default" | "positive" | "negative" | "warning";
type TrendDirection = "up" | "down";

const iconStyles: Record<StatCardVariant, string> = {
  default: "text-[#666]",
  positive: "text-white",
  negative: "text-[#444]",
  warning: "text-[#888]",
};

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string | undefined;
  trendDirection?: TrendDirection | undefined;
  variant?: StatCardVariant | undefined;
  className?: string | undefined;
};

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendDirection = "up",
  variant = "default",
  className,
}: StatCardProps) {
  const TrendIcon = trendDirection === "up" ? ArrowUp : ArrowDown;

  return (
    <article
      className={cn(
        "border border-[#222] bg-[#111] p-4 transition-colors duration-150 hover:border-[#333]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs uppercase tracking-widest text-[#666]">{label}</p>
        <Icon
          className={cn("h-3.5 w-3.5", iconStyles[variant])}
          strokeWidth={1.5}
        />
      </div>
      <p className="mt-4 text-2xl font-bold tabular-nums tracking-tight text-white">
        {value}
      </p>
      {trend ? (
        <p className="mt-3 flex items-center gap-1 text-xs text-[#666]">
          <TrendIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{trend}</span>
        </p>
      ) : null}
    </article>
  );
}
