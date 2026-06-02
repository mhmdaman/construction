import Link from "next/link";
import { FileText, CheckCircle, Clock, XCircle } from "lucide-react";

import { auth } from "@/auth";
import { getReportsBySupervisor } from "@/actions/report.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { RecentReportsTable } from "./client";

export default async function SupervisorDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const result = await getReportsBySupervisor(session.user.id);
  const reports = result.success ? result.data : [];

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  };

  const draftsCount = reports.filter((r) => r.status === "DRAFT").length;
  
  const submittedThisMonth = reports.filter(
    (r) => r.status === "SUBMITTED" && isCurrentMonth(r.date)
  ).length;
  
  const approvedThisMonth = reports.filter(
    (r) => r.status === "APPROVED" && r.approvedAt && isCurrentMonth(r.approvedAt)
  ).length;
  
  const rejectedCount = reports.filter((r) => r.status === "REJECTED").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <PageHeader title="DASHBOARD" subtitle="Overview of your site reports" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="DRAFTS"
          value={draftsCount}
          icon={FileText}
          variant="default"
        />
        <StatCard
          label="SUBMITTED"
          value={submittedThisMonth}
          icon={Clock}
          variant="default"
        />
        <StatCard
          label="APPROVED"
          value={approvedThisMonth}
          icon={CheckCircle}
          variant="positive"
        />
        <StatCard
          label="REJECTED"
          value={rejectedCount}
          icon={XCircle}
          variant={rejectedCount > 0 ? "negative" : "default"}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Link
          href="/supervisor/reports/new?type=daily"
          className="flex-1 sm:flex-none text-center bg-white text-black text-xs uppercase tracking-widest px-6 py-3 hover:bg-[#ccc] transition-colors"
        >
          NEW DAILY REPORT &rarr;
        </Link>
        <Link
          href="/supervisor/reports/new?type=weekly"
          className="flex-1 sm:flex-none text-center border border-[#222] text-[#666] text-xs uppercase tracking-widest px-6 py-3 hover:border-[#444] hover:text-white transition-colors"
        >
          NEW WEEKLY REPORT &rarr;
        </Link>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-white">Recent Reports</h2>
        <RecentReportsTable data={reports.slice(0, 10)} />
      </div>
    </div>
  );
}
