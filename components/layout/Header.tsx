"use client";

import { useMemo, useState } from "react";
import { Menu } from "lucide-react";

import { RoleBadge } from "@/components/reports/StatusBadge";
import { MobileSidebar, type NavItem } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";

type HeaderUser = {
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "SUPERVISOR";
  initials?: string | undefined;
};

type HeaderProps = {
  breadcrumbs: string[];
  user: HeaderUser;
  navItems?: NavItem[] | undefined;
  sidebarHeaderLabel?: string | undefined;
  rejectedCount?: number | undefined;
  onLogout?: (() => void) | undefined;
  className?: string | undefined;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function Header({
  breadcrumbs,
  user,
  navItems = [],
  sidebarHeaderLabel,
  rejectedCount,
  onLogout,
  className,
}: HeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const initials = useMemo(
    () => user.initials ?? getInitials(user.name),
    [user.initials, user.name],
  );

  return (
    <header
      className={cn(
        "flex h-14 items-center justify-between border-b border-[#222] bg-[#0a0a0a] px-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="text-[#666] transition-colors duration-150 hover:text-white lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
          <span className="sr-only">Open navigation</span>
        </button>
        <nav className="min-w-0 truncate text-xs uppercase tracking-widest text-[#666]">
          {breadcrumbs.map((crumb, index) => (
            <span key={`${crumb}-${index}`}>
              {index > 0 ? <span className="px-2 text-[#333]">/</span> : null}
              <span>{crumb}</span>
            </span>
          ))}
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#333] bg-[#111] text-xs font-bold text-white">
          {initials}
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="text-sm tracking-tight text-white">{user.name}</span>
          <RoleBadge role={user.role} />
        </div>
      </div>
      <MobileSidebar
        navItems={navItems}
        userName={user.name}
        headerLabel={sidebarHeaderLabel}
        rejectedCount={rejectedCount}
        onLogout={onLogout}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
      />
    </header>
  );
}
