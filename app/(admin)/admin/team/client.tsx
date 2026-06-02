"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { SupervisorDialog, ToggleUserButton } from "@/components/admin/AdminActions";

type SupervisorRow = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  supervisorSites: Array<{ site: { name: string } }>;
};

export function TeamClientTable({ data, orgId }: { data: SupervisorRow[], orgId: string }) {
  const columns: ColumnDef<SupervisorRow>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "email", header: "EMAIL" },
    {
      header: "ASSIGNED SITES",
      cell: ({ row }) =>
        row.original.supervisorSites.length
          ? row.original.supervisorSites.map((assignment) => assignment.site.name).join(", ")
          : "-",
    },
    {
      header: "STATUS",
      cell: ({ row }) => (
        <span className="text-xs uppercase tracking-widest text-[#666]">
          {row.original.isActive ? "ACTIVE" : "INACTIVE"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <SupervisorDialog user={row.original} orgId={orgId} />
          <ToggleUserButton userId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  return <DataTable data={data} columns={columns} searchPlaceholder="Search team" />;
}
