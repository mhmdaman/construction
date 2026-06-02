import { Role } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getReportsByOrg } from "@/actions/report.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReportsFilterBar, ReportsTable, type AdminReportRow } from "@/components/admin/ReportsTable";

type ReportsPageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminReportsPage({ searchParams }: ReportsPageProps) {
  const session = await auth();
  const orgId = session?.user?.orgId;
  if (!orgId) return null;

  const filters = {
    siteId: firstParam(searchParams.siteId),
    supervisorId: firstParam(searchParams.supervisorId),
    status: firstParam(searchParams.status),
    reportType: firstParam(searchParams.reportType),
    dateFrom: firstParam(searchParams.dateFrom),
    dateTo: firstParam(searchParams.dateTo),
    search: firstParam(searchParams.search),
  };

  const [reportsResult, sites, supervisors] = await Promise.all([
    getReportsByOrg(orgId, filters),
    db.site.findMany({ where: { orgId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.user.findMany({
      where: { orgId, role: Role.SUPERVISOR },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!reportsResult.success) {
    return <p className="text-sm text-[#666]">{reportsResult.error}</p>;
  }

  const reports: AdminReportRow[] = reportsResult.data.map((report) => ({
    id: report.id,
    date: report.date,
    projectName: report.projectName,
    reportType: report.reportType,
    status: report.status,
    createdAt: report.createdAt,
    site: { id: report.site.id, name: report.site.name },
    supervisor: { id: report.supervisor.id, name: report.supervisor.name },
  }));

  return (
    <div className="space-y-4">
      <PageHeader title="REPORTS" subtitle={`${reports.length} TOTAL`} breadcrumb="ADMIN / REPORTS" />
      <ReportsFilterBar sites={sites} supervisors={supervisors} />
      <ReportsTable reports={reports} />
    </div>
  );
}

