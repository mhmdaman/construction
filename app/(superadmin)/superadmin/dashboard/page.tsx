import Link from "next/link";
import { Suspense } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2, FileText, MapPin, Users } from "lucide-react";
import { Role } from "@prisma/client";
import { format, parseISO } from "date-fns";

import { db } from "@/lib/db";
import { getPlatformStats } from "@/actions/report.actions";
import { DataTable } from "@/components/ui/DataTable";
import { CardSkeleton, TableSkeleton } from "@/components/ui/LoadingSkeleton";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { RoleBadge } from "@/components/reports/StatusBadge";
import { ReportsLineChart } from "@/components/superadmin/SuperAdminChart";
import { DashboardClientTable } from "./client";

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

async function DashboardContent() {
  const stats = await getPlatformStats();
  if (!stats.success) return <p className="text-sm text-[#666]">{stats.error}</p>;

  const [activeSites, organisations, reportGroups, recentUsers] = await Promise.all([
    db.site.count({ where: { isActive: true } }),
    db.organisation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        users: { select: { role: true } },
        sites: { select: { id: true } },
      },
    }),
    db.report.groupBy({ by: ["orgId"], _count: { id: true } }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { org: { select: { name: true } } },
    }),
  ]);

  const orgRows = organisations.map((org) => ({
    id: org.id,
    name: org.name,
    admins: org.users.filter((user) => user.role === Role.ADMIN).length,
    supervisors: org.users.filter((user) => user.role === Role.SUPERVISOR).length,
    sites: org.sites.length,
    reports: reportGroups.find((group) => group.orgId === org.id)?._count.id ?? 0,
    isActive: org.isActive,
  }));

  const chartData = stats.data.reportsPerMonth.map((point) => ({
    month: format(parseISO(`${point.month}-01`), "MMM"),
    count: point.count,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="TOTAL ORGANISATIONS" value={stats.data.totalOrgs} icon={Building2} />
        <StatCard label="TOTAL USERS" value={stats.data.totalUsers} icon={Users} />
        <StatCard label="TOTAL REPORTS" value={stats.data.totalReports} icon={FileText} />
        <StatCard label="ACTIVE SITES" value={activeSites} icon={MapPin} />
      </div>
      <ReportsLineChart data={chartData} />
      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-[#666]">ORGANISATIONS</h2>
        <DashboardClientTable data={orgRows} />
      </section>
      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-3 text-xs uppercase tracking-widest text-[#666]">RECENT USERS CREATED</h2>
        <div>
          {recentUsers.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center gap-3 border-b border-[#1a1a1a] py-3 text-sm text-[#ccc] last:border-b-0">
              <span className="text-white">{user.name}</span>
              <span>{user.email}</span>
              <RoleBadge role={user.role} />
              <span className="text-[#666]">{user.org.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SuperAdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="DASHBOARD" subtitle="PLATFORM OVERVIEW" breadcrumb="SUPER ADMIN / DASHBOARD" />
      <Suspense fallback={<><CardSkeleton /><TableSkeleton /></>}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
