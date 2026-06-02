"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/ui/DataTable";
import {
  OrganisationDialog,
  ToggleOrgButton,
} from "@/components/superadmin/SuperAdminActions";

type OrgRow = {
  id: string;
  name: string;
  address: string | null;
  logoUrl: string | null;
  admins: number;
  supervisors: number;
  sites: number;
  isActive: boolean;
};

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

const columns: ColumnDef<OrgRow>[] = [
  { accessorKey: "name", header: "ORGANISATION" },
  { accessorKey: "address", header: "ADDRESS", cell: ({ row }) => row.original.address ?? "-" },
  { accessorKey: "admins", header: "ADMINS" },
  { accessorKey: "supervisors", header: "SUPERVISORS" },
  { accessorKey: "sites", header: "SITES" },
  { header: "STATUS", cell: ({ row }) => statusBadge(row.original.isActive) },
  {
    id: "actions",
    header: "ACTIONS",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/superadmin/organisations/${row.original.id}`}
          className="inline-flex h-9 items-center border border-[#222] px-3 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
        >
          View
        </Link>
        <OrganisationDialog organisation={row.original} />
        <ToggleOrgButton orgId={row.original.id} active={row.original.isActive} />
      </div>
    ),
  },
];

export function OrganisationsClientTable({ data }: { data: OrgRow[] }) {
  return <DataTable data={data} columns={columns} searchPlaceholder="Search organisations" />;
}
