import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReportStatus } from "@prisma/client";

import { auth } from "@/auth";
import { getReportById } from "@/actions/report.actions";
import { getSupervisorSites } from "@/actions/site.actions";
import { ReportForm } from "@/components/forms/ReportForm";
import { ReportView } from "@/components/reports/ReportView";

type ReportDetailProps = {
  params: { reportId: string };
};

export default async function SupervisorReportDetailPage({ params }: ReportDetailProps) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [reportResult, sitesResult] = await Promise.all([
    getReportById(params.reportId),
    getSupervisorSites(session.user.id),
  ]);

  if (!reportResult.success) {
    return <p className="text-sm text-[#666]">{reportResult.error}</p>;
  }
  if (!sitesResult.success) {
    return <p className="text-sm text-[#666]">{sitesResult.error}</p>;
  }

  const report = reportResult.data;
  const canEdit = report.status === ReportStatus.DRAFT || report.status === ReportStatus.REJECTED;

  return (
    <div className="space-y-5">
      <Link href="/supervisor/reports" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#666] hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        REPORTS
      </Link>

      {report.status === ReportStatus.REJECTED ? (
        <div className="border border-[#333] p-3 text-sm text-[#888]">
          <p className="mb-1 text-xs uppercase tracking-widest text-red-400">REPORT REJECTED</p>
          {report.adminNote ?? "Please review and resubmit this report."}
        </div>
      ) : null}

      {canEdit ? (
        <ReportForm
          report={report}
          sites={sitesResult.data.map((site) => ({
            id: site.id,
            name: site.name,
            location: site.location,
          }))}
          supervisorName={session.user.name ?? "Supervisor"}
        />
      ) : (
        <ReportView report={report} />
      )}
    </div>
  );
}
