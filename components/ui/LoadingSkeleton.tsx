import { cn } from "@/lib/utils";

type SkeletonProps = {
  className?: string | undefined;
};

function SkeletonBlock({ className }: SkeletonProps) {
  return <div className={cn("animate-pulse bg-[#1a1a1a]", className)} />;
}

export function TableSkeleton({ className }: SkeletonProps) {
  return (
    <div className={cn("border border-[#222] bg-[#111]", className)}>
      <div className="grid grid-cols-4 gap-4 border-b border-[#222] p-4">
        <SkeletonBlock className="h-3 w-24" />
        <SkeletonBlock className="h-3 w-32" />
        <SkeletonBlock className="h-3 w-20" />
        <SkeletonBlock className="h-3 w-28" />
      </div>
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="grid grid-cols-4 gap-4 border-b border-[#1a1a1a] p-4 last:border-b-0"
        >
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-4 w-40" />
          <SkeletonBlock className="h-4 w-24" />
          <SkeletonBlock className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ className }: SkeletonProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="border border-[#222] bg-[#111] p-4">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="mt-5 h-7 w-20" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton({ className }: SkeletonProps) {
  return (
    <div className={cn("grid gap-5 md:grid-cols-2", className)}>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="space-y-2">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}
