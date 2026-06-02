"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import type { ReportStatus, ReportType } from "@prisma/client";

import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/reports/StatusBadge";

type ReportData = {
  id: string;
  date: Date;
  reportType: ReportType;
  projectName: string | null;
  site: { name: string };
  status: ReportStatus;
  createdAt: Date; // For submitted at
};

const columns: ColumnDef<ReportData>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => format(new Date(row.original.date), "dd MMM yyyy"),
  },
  {
    accessorKey: "reportType",
    header: "Type",
  },
  {
    accessorKey: "projectName",
    header: "Project Name",
    cell: ({ row }) => row.original.projectName || "-",
  },
  {
    accessorKey: "site.name",
    header: "Site",
    cell: ({ row }) => row.original.site.name,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "createdAt",
    header: "Submitted At",
    cell: ({ row }) => {
      // If DRAFT, it's not technically submitted, but we just show creation date or '-' 
      if (row.original.status === "DRAFT") return "-";
      return format(new Date(row.original.createdAt), "dd MMM yyyy HH:mm");
    },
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

export function ReportsClient({ data }: { data: ReportData[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const filteredData = useMemo(() => {
    return data.filter((report) => {
      if (statusFilter !== "ALL" && report.status !== statusFilter) return false;
      if (typeFilter !== "ALL" && report.reportType !== typeFilter) return false;

      if (dateFrom || dateTo) {
        const reportDate = new Date(report.date);
        const from = dateFrom ? startOfDay(new Date(dateFrom)) : new Date(0);
        const to = dateTo ? endOfDay(new Date(dateTo)) : new Date(8640000000000000); // max date
        
        if (!isWithinInterval(reportDate, { start: from, end: to })) {
          return false;
        }
      }

      return true;
    });
  }, [data, statusFilter, typeFilter, dateFrom, dateTo]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center border border-[#222] bg-[#111] p-4">
        <div className="flex-1 space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-[#666]">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-xs text-white focus:border-[#444] focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div className="flex-1 space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-[#666]">Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-xs text-white focus:border-[#444] focus:outline-none"
          >
            <option value="ALL">All Types</option>
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
          </select>
        </div>
        <div className="flex-1 space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-[#666]">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-xs text-white focus:border-[#444] focus:outline-none [color-scheme:dark]"
          />
        </div>
        <div className="flex-1 space-y-1">
          <label className="text-[10px] uppercase tracking-widest text-[#666]">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-xs text-white focus:border-[#444] focus:outline-none [color-scheme:dark]"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredData}
        searchPlaceholder="Search projects..."
        searchColumn="projectName"
        emptyMessage="No reports found matching criteria"
      />
    </div>
  );
}
