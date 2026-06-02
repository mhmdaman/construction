import type { ColumnDef } from "@tanstack/react-table";
import { Activity, CheckCircle, Clock, MapPin, XCircle } from "lucide-react";
import { ReportStatus } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getDashboardStats } from "@/actions/report.actions";
import { formatDateShort } from "@/lib/utils";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { DashboardCharts } from "@/components/admin/AdminCharts";
import { DashboardClientTable } from "./client";
import { ApproveReportButton, ViewReportLink } from "@/components/admin/AdminActions";

export default async function AdminDashboardPage() {
  const session = await auth();
  const orgId = session?.user?.orgId;
  if (!orgId) return null;

  const stats = await getDashboardStats(orgId);
  if (!stats.success) {
    return <p className="text-sm text-[#666]">{stats.error}</p>;
  }

  const recentReports = await db.report.findMany({
    where: { orgId, status: ReportStatus.SUBMITTED },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      site: { select: { name: true } },
      supervisor: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="PENDING APPROVAL" value={stats.data.pendingCount} icon={Clock} variant="warning" />
        <StatCard label="APPROVED THIS WEEK" value={stats.data.approvedThisWeek} icon={CheckCircle} variant="positive" />
        <StatCard label="REJECTED" value={stats.data.rejectedCount} icon={XCircle} variant="negative" />
        <StatCard label="TOTAL SITES" value={stats.data.totalSites} icon={MapPin} />
      </div>
      <DashboardCharts reportsPerDay={stats.data.reportsPerDay} statusBreakdown={stats.data.statusBreakdown} />
      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-[#666]">RECENT SUBMITTED REPORTS</h2>
        <DashboardClientTable data={recentReports} />
      </section>
    </div>
  );
}

