"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  Building2,
  FileText,
  HardHat,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

import { cn } from "@/lib/utils";

const navIcons = {
  dashboard: LayoutDashboard,
  reports: FileText,
  sites: MapPin,
  team: Users,
  settings: Settings,
  organisations: Building2,
  users: Users,
  profile: User,
} as const;

export type NavItem = {
  icon: keyof typeof navIcons;
  label: string;
  href: string;
  badge?: number | string | undefined;
};

type SidebarProps = {
  navItems: NavItem[];
  userName?: string | undefined;
  headerLabel?: string | undefined;
  rejectedCount?: number | undefined;
  onLogout?: (() => void) | undefined;
  className?: string | undefined;
};

type MobileSidebarProps = SidebarProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function SidebarBody({ navItems, userName, headerLabel, rejectedCount, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const handleLogout = onLogout ?? (async () => {
    try {
      await signOut({ callbackUrl: "/login", redirect: true });
    } catch (error) {
      console.error("Signout error, falling back to redirect:", error);
      window.location.href = "/login";
    }
  });

  return (
    <div className="scanline-hud flex h-full flex-col bg-[#111]">
      <div className="border-b border-[#222] px-4 py-5">
        <div className="flex items-center gap-2">
          <HardHat className="h-4 w-4 text-white" strokeWidth={1.5} />
          <div className="leading-none">
            <span className="block text-sm font-bold uppercase tracking-widest text-white">
              SITESYNC
            </span>
            <span className="mt-1 block text-xs uppercase tracking-widest text-[#666]">
              REPORTS
            </span>
            {headerLabel ? (
              <span className="mt-2 block text-xs uppercase tracking-widest text-[#444]">
                {headerLabel}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {rejectedCount ? (
        <div className="mx-3 mt-3 border border-[#222] p-2 text-xs uppercase tracking-widest text-[#666]">
          <span className="text-[#888]">●</span> {rejectedCount} REPORT
          {rejectedCount === 1 ? "" : "S"} REJECTED
        </div>
      ) : null}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = navIcons[item.icon];

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 border-l-2 border-transparent px-3 py-2 text-xs uppercase tracking-widest text-[#666] transition-all duration-200 ease-smooth-out hover:bg-[#1a1a1a] hover:text-white hover:pl-4",
                isActive && "border-white bg-[#1a1a1a] text-white",
              )}
            >
              <Icon className={cn("h-3.5 w-3.5 transition-transform duration-200", isActive && "scale-110")} strokeWidth={1.5} />
              <span>{item.label}</span>
              {item.badge ? (
                <span className="ml-auto border border-[#333] px-1.5 py-0.5 text-[10px] leading-none text-[#888] transition-colors duration-200">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[#222] p-4">
        {userName ? (
          <p className="mb-3 truncate text-xs uppercase tracking-widest text-[#666]">
            {userName}
          </p>
        ) : null}
        <button
          type="button"
          className="flex w-full items-center gap-2 text-xs uppercase tracking-widest text-[#666] transition-all duration-200 ease-smooth-out hover:text-white hover:pl-1"
          onClick={handleLogout}
        >
          <LogOut className="h-3.5 w-3.5 transition-transform duration-200 hover:scale-110" strokeWidth={1.5} />
          Logout
        </button>
      </div>
    </div>
  );
}

export function Sidebar({
  navItems,
  userName,
  headerLabel,
  rejectedCount,
  onLogout,
  className,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "hidden sticky top-0 h-screen w-64 shrink-0 border-r border-[#222] bg-[#111] transition-all duration-300 ease-smooth-out lg:block",
        className,
      )}
    >
      <SidebarBody
        navItems={navItems}
        userName={userName}
        headerLabel={headerLabel}
        rejectedCount={rejectedCount}
        onLogout={onLogout}
      />
    </aside>
  );
}

export function MobileSidebar({
  navItems,
  userName,
  headerLabel,
  rejectedCount,
  onLogout,
  open,
  onOpenChange,
}: MobileSidebarProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 animate-overlay-show lg:hidden" />
        <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 border-r border-[#222] bg-[#111] animate-sidebar-slide lg:hidden">
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <Dialog.Close className="absolute right-3 top-3 text-[#666] transition-all duration-200 ease-smooth-out hover:text-white hover:scale-110">
            <X className="h-4 w-4" strokeWidth={1.5} />
            <span className="sr-only">Close navigation</span>
          </Dialog.Close>
          <SidebarBody
            navItems={navItems}
            userName={userName}
            headerLabel={headerLabel}
            rejectedCount={rejectedCount}
            onLogout={onLogout}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
