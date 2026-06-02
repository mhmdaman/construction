import { auth } from "@/auth";
import { getSupervisorSites } from "@/actions/site.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReportForm } from "@/components/forms/ReportForm";

export default async function NewSupervisorReportPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const sites = await getSupervisorSites(session.user.id);
  if (!sites.success) {
    return <p className="text-sm text-[#666]">{sites.error}</p>;
  }

  return (
    <div className="space-y-4">
      <PageHeader title="NEW REPORT" breadcrumb="SUPERVISOR / REPORTS / NEW" />
      <ReportForm
        sites={sites.data.map((site) => ({
          id: site.id,
          name: site.name,
          location: site.location,
        }))}
        supervisorName={session.user.name ?? "Supervisor"}
      />
    </div>
  );
}
