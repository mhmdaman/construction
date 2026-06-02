import { Suspense } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { formatDateShort } from "@/lib/utils";
import { DataTable } from "@/components/ui/DataTable";
import { TableSkeleton } from "@/components/ui/LoadingSkeleton";
import { PageHeader } from "@/components/ui/PageHeader";
import { RoleBadge } from "@/components/reports/StatusBadge";
import {
  ToggleUserButton,
  UserDialog,
} from "@/components/superadmin/SuperAdminActions";

type UsersPageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

function FilterBar({
  organisations,
  role,
  orgId,
  status,
}: {
  organisations: Array<{ id: string; name: string }>;
  role: string;
  orgId: string;
  status: string;
}) {
  const inputClass =
    "h-10 border border-[#222] bg-[#0a0a0a] px-3 text-xs uppercase tracking-widest text-white outline-none focus:border-[#444]";

  return (
    <form className="flex flex-wrap gap-3 border border-[#222] bg-[#111] p-3">
      <select name="role" defaultValue={role} className={inputClass}>
        <option value="ALL">ALL ROLES</option>
        {Object.values(Role).map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
      <select name="orgId" defaultValue={orgId} className={inputClass}>
        <option value="ALL">ALL ORGANISATIONS</option>
        {organisations.map((org) => (
          <option key={org.id} value={org.id}>{org.name}</option>
        ))}
      </select>
      <select name="status" defaultValue={status} className={inputClass}>
        <option value="ALL">ALL STATUS</option>
        <option value="ACTIVE">ACTIVE</option>
        <option value="INACTIVE">INACTIVE</option>
      </select>
      <button className="h-10 border border-[#222] px-3 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white">
        Apply
      </button>
    </form>
  );
}

import { UsersClientTable } from "./client";

async function UsersTable({
  role,
  orgId,
  status,
  organisations,
}: {
  role: string;
  orgId: string;
  status: string;
  organisations: Array<{ id: string; name: string }>;
}) {
  const users = await db.user.findMany({
    where: {
      ...(role !== "ALL" ? { role: role as Role } : {}),
      ...(orgId !== "ALL" ? { orgId } : {}),
      ...(status !== "ALL" ? { isActive: status === "ACTIVE" } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { org: { select: { name: true } } },
  });

  return <UsersClientTable data={users} organisations={organisations} />;
}

export default async function SuperAdminUsersPage({ searchParams }: UsersPageProps) {
  const [organisations] = await Promise.all([
    db.organisation.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const role = firstParam(searchParams.role) ?? "ALL";
  const orgId = firstParam(searchParams.orgId) ?? "ALL";
  const status = firstParam(searchParams.status) ?? "ALL";

  return (
    <div className="space-y-4">
      <PageHeader
        title="USERS"
        breadcrumb="SUPER ADMIN / USERS"
        actions={<UserDialog organisations={organisations} />}
      />
      <FilterBar organisations={organisations} role={role} orgId={orgId} status={status} />
      <Suspense fallback={<TableSkeleton />}>
        <UsersTable role={role} orgId={orgId} status={status} organisations={organisations} />
      </Suspense>
    </div>
  );
}
