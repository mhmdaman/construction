"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { formatDateShort } from "@/lib/utils";
import { DataTable } from "@/components/ui/DataTable";
import { RoleBadge } from "@/components/reports/StatusBadge";
import {
  ToggleUserButton,
  UserDialog,
} from "@/components/superadmin/SuperAdminActions";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  org: { name: string };
};

type UsersClientTableProps = {
  data: UserRow[];
  organisations: Array<{ id: string; name: string }>;
};

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

export function UsersClientTable({ data, organisations }: UsersClientTableProps) {
  const columns: ColumnDef<UserRow>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "email", header: "EMAIL" },
    { header: "ROLE", cell: ({ row }) => <RoleBadge role={row.original.role} /> },
    { header: "ORGANISATION", cell: ({ row }) => row.original.org.name },
    { header: "STATUS", cell: ({ row }) => statusBadge(row.original.isActive) },
    { header: "CREATED", cell: ({ row }) => formatDateShort(row.original.createdAt) },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <UserDialog user={row.original} organisations={organisations} />
          <ToggleUserButton userId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  return <DataTable data={data} columns={columns} searchPlaceholder="Search users" />;
}
