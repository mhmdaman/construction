"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/reports/StatusBadge";
import type { ReportStatus, ReportType } from "@prisma/client";

type ReportData = {
  id: string;
  date: Date;
  reportType: ReportType;
  projectName: string | null;
  status: ReportStatus;
};

const columns: ColumnDef<ReportData>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      const isRejected = row.original.status === "REJECTED";
      return (
        <div className={`flex h-full items-center ${isRejected ? "border-l-2 border-[#444] pl-3 -ml-4" : ""}`}>
          {format(new Date(row.original.date), "dd MMM yyyy")}
        </div>
      );
    },
  },
  {
    accessorKey: "reportType",
    header: "Type",
  },
  {
    accessorKey: "projectName",
    header: "Project",
    cell: ({ row }) => row.original.projectName || "-",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const canEdit = row.original.status === "DRAFT" || row.original.status === "REJECTED";
      return (
        <div className="flex items-center gap-3">
          <Link
            href={`/supervisor/reports/${row.original.id}`}
            className="text-xs uppercase tracking-widest text-[#666] hover:text-white transition-colors"
          >
            View
          </Link>
          {canEdit && (
            <Link
              href={`/supervisor/reports/${row.original.id}/edit`}
              className="text-xs uppercase tracking-widest text-[#666] hover:text-white transition-colors"
            >
              Edit
            </Link>
          )}
        </div>
      );
    },
  },
];

export function RecentReportsTable({ data }: { data: ReportData[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Search projects..."
      searchColumn="projectName"
      emptyMessage="No recent reports found"
    />
  );
}
