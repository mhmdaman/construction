import { cn } from "@/lib/utils";

type Status = "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";
type Role = "SUPER_ADMIN" | "ADMIN" | "SUPERVISOR";

const statusStyles: Record<Status, string> = {
  DRAFT: "border-[#333] text-[#555]",
  SUBMITTED: "border-[#666] text-[#888]",
  APPROVED: "border-[#999] text-white",
  REJECTED: "border-[#333] text-[#444]",
};

const roleStyles: Record<Role, string> = {
  SUPER_ADMIN: "border-[#444] text-[#888]",
  ADMIN: "border-[#444] text-[#888]",
  SUPERVISOR: "border-[#333] text-[#666]",
};

const badgeBase =
  "inline-flex items-center border bg-transparent px-2 py-0.5 text-xs font-medium uppercase tracking-widest transition-colors duration-150";

type StatusBadgeProps = {
  status: Status;
  className?: string | undefined;
};

type RoleBadgeProps = {
  role: Role;
  className?: string | undefined;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(badgeBase, statusStyles[status], className)}>
      {status}
    </span>
  );
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span className={cn(badgeBase, roleStyles[role], className)}>
      {role.replace("_", " ")}
    </span>
  );
}
