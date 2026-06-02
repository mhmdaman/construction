import { auth } from "@/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { RoleBadge } from "@/components/reports/StatusBadge";
import { SuperAdminPasswordForm } from "@/components/superadmin/SuperAdminActions";

export default async function SuperAdminSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="SUPER ADMIN SETTINGS"
        subtitle="ACCOUNT AND SECURITY"
        breadcrumb="SUPER ADMIN / SETTINGS"
      />

      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">CHANGE PASSWORD</h2>
        <SuperAdminPasswordForm userId={session.user.id} />
      </section>

      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">ACCOUNT INFO</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#666]">Name</p>
            <p className="mt-2 text-sm text-[#ccc]">{session.user.name ?? "-"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#666]">Email</p>
            <p className="mt-2 text-sm text-[#ccc]">{session.user.email ?? "-"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#666]">Role</p>
            <div className="mt-2"><RoleBadge role={session.user.role} /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
