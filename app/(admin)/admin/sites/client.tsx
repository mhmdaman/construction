"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { ManageSupervisorsDialog, SiteDialog, ToggleSiteButton } from "@/components/admin/AdminActions";

type SiteRow = {
  id: string;
  name: string;
  location: string | null;
  isActive: boolean;
  supervisors: Array<{ supervisorId: string; supervisor: { name: string } }>;
};

type SupervisorOption = {
  id: string;
  name: string;
  email: string;
};

export function SitesClientTable({ data, supervisors }: { data: SiteRow[], supervisors: SupervisorOption[] }) {
  const columns: ColumnDef<SiteRow>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "location", header: "LOCATION", cell: ({ row }) => row.original.location ?? "-" },
    {
      header: "SUPERVISORS",
      cell: ({ row }) =>
        row.original.supervisors.length
          ? row.original.supervisors.map((item) => item.supervisor.name).join(", ")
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
        <div className="flex flex-wrap gap-2">
          <SiteDialog 
            site={row.original} 
            supervisors={supervisors} 
            assignedIds={row.original.supervisors.map((item) => item.supervisorId)} 
          />
          <ManageSupervisorsDialog
            siteId={row.original.id}
            supervisors={supervisors}
            assignedIds={row.original.supervisors.map((item) => item.supervisorId)}
          />
          <ToggleSiteButton siteId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  return <DataTable data={data} columns={columns} searchPlaceholder="Search sites" />;
}
