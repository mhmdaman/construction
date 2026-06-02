"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import { ReportStatus, ReportType } from "@prisma/client";
import { toast } from "sonner";

import { StatusBadge } from "@/components/reports/StatusBadge";
import { DataTable } from "@/components/ui/DataTable";
import { approveReport } from "@/actions/report.actions";
import { formatDateShort } from "@/lib/utils";

import { HudButton, HudInput, HudSelect, ViewReportLink } from "./AdminActions";

export type AdminReportRow = {
  id: string;
  date: Date;
  projectName: string | null;
  reportType: ReportType;
  status: ReportStatus;
  createdAt: Date;
  site: { id: string; name: string };
  supervisor: { id: string; name: string };
};

export function ReportsFilterBar({
  sites,
  supervisors,
}: {
  sites: { id: string; name: string }[];
  supervisors: { id: string; name: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/admin/reports?${params.toString()}`);
  }

  return (
    <div className="grid gap-3 border-b border-[#222] bg-[#111] p-3 md:grid-cols-2 xl:grid-cols-7">
      <HudSelect defaultValue={searchParams.get("siteId") ?? ""} onChange={(event) => update("siteId", event.target.value)}>
        <option value="">ALL SITES</option>
        {sites.map((site) => <option key={site.id} value={site.id}>{site.name}</option>)}
      </HudSelect>
      <HudSelect defaultValue={searchParams.get("supervisorId") ?? ""} onChange={(event) => update("supervisorId", event.target.value)}>
        <option value="">ALL SUPERVISORS</option>
        {supervisors.map((supervisor) => <option key={supervisor.id} value={supervisor.id}>{supervisor.name}</option>)}
      </HudSelect>
      <HudSelect defaultValue={searchParams.get("status") ?? ""} onChange={(event) => update("status", event.target.value)}>
        <option value="">ALL STATUS</option>
        {Object.values(ReportStatus).map((status) => <option key={status} value={status}>{status}</option>)}
      </HudSelect>
      <HudSelect defaultValue={searchParams.get("reportType") ?? ""} onChange={(event) => update("reportType", event.target.value)}>
        <option value="">ALL TYPES</option>
        {Object.values(ReportType).map((type) => <option key={type} value={type}>{type}</option>)}
      </HudSelect>
      <HudInput type="date" defaultValue={searchParams.get("dateFrom") ?? ""} onChange={(event) => update("dateFrom", event.target.value)} />
      <HudInput type="date" defaultValue={searchParams.get("dateTo") ?? ""} onChange={(event) => update("dateTo", event.target.value)} />
      <HudInput placeholder="Search" defaultValue={searchParams.get("search") ?? ""} onBlur={(event) => update("search", event.target.value)} />
    </div>
  );
}

export function ReportsTable({ reports }: { reports: AdminReportRow[] }) {
  const router = useRouter();
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [pending, startTransition] = useTransition();
  const selectedIds = Object.entries(selection)
    .filter(([, selected]) => selected)
    .map(([id]) => id);

  const columns: ColumnDef<AdminReportRow>[] = [
    { accessorKey: "date", header: "DATE", cell: ({ row }) => formatDateShort(row.original.date) },
    { accessorKey: "projectName", header: "PROJECT", cell: ({ row }) => row.original.projectName ?? "-" },
    { header: "SITE", cell: ({ row }) => row.original.site.name },
    { header: "SUPERVISOR", cell: ({ row }) => row.original.supervisor.name },
    { accessorKey: "reportType", header: "TYPE" },
    { accessorKey: "status", header: "STATUS", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { accessorKey: "createdAt", header: "SUBMITTED AT", cell: ({ row }) => formatDateShort(row.original.createdAt) },
    { id: "actions", header: "ACTIONS", cell: ({ row }) => <ViewReportLink href={`/admin/reports/${row.original.id}`} /> },
  ];

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 ? (
        <HudButton
          disabled={pending}
          className="border-[#444] text-white"
          onClick={() => {
            startTransition(async () => {
              const results = await Promise.all(selectedIds.map((id) => approveReport(id)));
              const failed = results.find((result) => !result.success);
              if (failed && !failed.success) {
                toast.error(failed.error);
              } else {
                toast.success("Selected reports approved");
                setSelection({});
                router.refresh();
              }
            });
          }}
        >
          Bulk Approve ({selectedIds.length})
        </HudButton>
      ) : null}
      <DataTable
        data={reports}
        columns={columns}
        enableSelection
        pageSize={10}
        getRowId={(row) => row.id}
        onRowSelectionChange={setSelection}
      />
    </div>
  );
}

