import { auth } from "@/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { PasswordForm, ProfileForm } from "@/components/admin/AdminActions";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user?.id || !session.user.orgId) return null;

  const user = {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    role: session.user.role,
    orgId: session.user.orgId,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="SETTINGS" subtitle="PROFILE AND ACCESS" breadcrumb="ADMIN / SETTINGS" />
      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">PROFILE</h2>
        <ProfileForm user={user} />
      </section>
      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">CHANGE PASSWORD</h2>
        <PasswordForm userId={user.id} />
      </section>
    </div>
  );
}

