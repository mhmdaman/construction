import { redirect } from "next/navigation";
import { ReportStatus, Role } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/Header";
import { Sidebar, type NavItem } from "@/components/layout/Sidebar";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== Role.ADMIN && session.user.role !== Role.SUPER_ADMIN) {
    redirect("/login");
  }
  if (!session.user.orgId) redirect("/login");
  return {
    id: session.user.id,
    name: session.user.name ?? "Admin",
    role: session.user.role,
    orgId: session.user.orgId,
  };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const pendingCount = await db.report.count({
    where: { orgId: user.orgId, status: ReportStatus.SUBMITTED },
  });

  const navItems: NavItem[] = [
    { icon: "dashboard", label: "Admin DB", href: "/admin/dashboard" },
    { icon: "dashboard", label: "Supervisor DB", href: "/supervisor/dashboard" },
    { icon: "reports", label: "Reports", href: "/admin/reports", badge: pendingCount },
    { icon: "sites", label: "Sites", href: "/admin/sites" },
    { icon: "team", label: "Team", href: "/admin/team" },
    { icon: "settings", label: "Settings", href: "/admin/settings" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="flex min-h-screen">
        <Sidebar navItems={navItems} userName={user.name} />
        <div className="min-w-0 flex-1">
          <Header
            breadcrumbs={["MANJUMMEL", "ADMIN"]}
            user={{ name: user.name, role: user.role }}
            navItems={navItems}
          />
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
