import { auth } from "@/auth";
import { getReportsBySupervisor } from "@/actions/report.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReportsClient } from "./client";

export default async function SupervisorReportsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const result = await getReportsBySupervisor(session.user.id);
  const reports = result.success ? result.data : [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <PageHeader title="MY REPORTS" subtitle="View and manage your reports" />
      
      <ReportsClient data={reports} />
    </div>
  );
}
