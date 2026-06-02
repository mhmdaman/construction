"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";

type OrgRow = {
  id: string;
  name: string;
  admins: number;
  supervisors: number;
  sites: number;
  reports: number;
  isActive: boolean;
};

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

export function DashboardClientTable({ data }: { data: OrgRow[] }) {
  const columns: ColumnDef<OrgRow>[] = [
    { accessorKey: "name", header: "ORGANISATION" },
    { accessorKey: "admins", header: "ADMINS" },
    { accessorKey: "supervisors", header: "SUPERVISORS" },
    { accessorKey: "sites", header: "SITES" },
    { accessorKey: "reports", header: "REPORTS" },
    { header: "STATUS", cell: ({ row }) => statusBadge(row.original.isActive) },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <Link
          href={`/superadmin/organisations/${row.original.id}`}
          className="inline-flex h-8 items-center border border-[#333] px-2 text-xs uppercase tracking-widest text-[#888] hover:border-white hover:text-white"
        >
          View
        </Link>
      ),
    },
  ];

  return <DataTable data={data} columns={columns} searchPlaceholder="Search organisations" />;
}
