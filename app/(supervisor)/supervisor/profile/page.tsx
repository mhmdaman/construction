import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChangePasswordForm } from "./client";

export default async function SupervisorProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      org: { select: { name: true } },
      supervisorSites: {
        include: { site: { select: { name: true } } },
      },
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <PageHeader title="PROFILE" subtitle="Manage your account details" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Info Section */}
        <div className="space-y-6">
          <div className="border border-[#222] bg-[#111] p-6">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest text-white border-b border-[#222] pb-2">
              User Information
            </h2>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#666]">Name</p>
                <p className="text-sm text-[#ccc]">{user.name}</p>
              </div>
              
              <div>
                <p className="text-xs uppercase tracking-widest text-[#666]">Email</p>
                <p className="text-sm text-[#ccc]">{user.email}</p>
              </div>
              
              <div>
                <p className="text-xs uppercase tracking-widest text-[#666]">Role</p>
                <span className="inline-block mt-1 bg-[#222] px-2 py-1 text-xs uppercase tracking-widest text-[#ccc]">
                  {user.role}
                </span>
              </div>
              
              <div>
                <p className="text-xs uppercase tracking-widest text-[#666]">Organisation</p>
                <p className="text-sm text-[#ccc]">{user.org?.name || "N/A"}</p>
              </div>
              
              <div>
                <p className="text-xs uppercase tracking-widest text-[#666]">Assigned Sites</p>
                {user.supervisorSites.length > 0 ? (
                  <ul className="mt-1 list-disc list-inside text-sm text-[#ccc]">
                    {user.supervisorSites.map((ss) => (
                      <li key={ss.siteId}>{ss.site.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#ccc]">None assigned</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Change Password Section */}
        <div className="space-y-6">
          <div className="border border-[#222] bg-[#111] p-6">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest text-white border-b border-[#222] pb-2">
              Change Password
            </h2>
            <ChangePasswordForm userId={user.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
