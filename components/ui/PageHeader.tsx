import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: string | undefined;
  breadcrumb?: string | undefined;
  actions?: ReactNode | undefined;
  className?: string | undefined;
};

export function PageHeader({
  title,
  subtitle,
  breadcrumb,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("mb-6 border-b border-[#222] pb-4", className)}>
      {breadcrumb ? (
        <p className="mb-2 text-xs uppercase tracking-widest text-[#444]">
          {breadcrumb}
        </p>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-xs uppercase tracking-widest text-[#666]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
