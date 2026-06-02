"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { ApproveReportButton, ViewReportLink } from "@/components/admin/AdminActions";
import { formatDateShort } from "@/lib/utils";

type RecentReport = {
  id: string;
  date: Date;
  reportType: string;
  status: string;
  site: { name: string };
  supervisor: { name: string };
};

export function DashboardClientTable({ data }: { data: RecentReport[] }) {
  const columns: ColumnDef<RecentReport>[] = [
    { header: "DATE", cell: ({ row }) => formatDateShort(row.original.date) },
    { header: "SITE", cell: ({ row }) => row.original.site.name },
    { header: "SUPERVISOR", cell: ({ row }) => row.original.supervisor.name },
    { accessorKey: "reportType", header: "TYPE" },
    { accessorKey: "status", header: "STATUS", cell: ({ row }) => <StatusBadge status={row.original.status as any} /> },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <ApproveReportButton reportId={row.original.id} />
          <ViewReportLink href={`/admin/reports/${row.original.id}`} />
        </div>
      ),
    },
  ];

  return <DataTable data={data} columns={columns} searchPlaceholder="Search reports" />;
}
