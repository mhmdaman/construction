import { redirect } from "next/navigation";
import { ReportStatus, Role } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/Header";
import { Sidebar, type NavItem } from "@/components/layout/Sidebar";

async function requireSupervisor() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (
    session.user.role !== Role.SUPERVISOR &&
    session.user.role !== Role.ADMIN &&
    session.user.role !== Role.SUPER_ADMIN
  ) {
    redirect("/login");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "Supervisor",
    role: session.user.role,
  };
}

export default async function SupervisorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSupervisor();
  const rejectedCount = await db.report.count({
    where: { supervisorId: user.id, status: ReportStatus.REJECTED },
  });

  const navItems: NavItem[] = [];

  if (user.role === Role.SUPER_ADMIN) {
    navItems.push(
      { icon: "dashboard", label: "Super Admin DB", href: "/superadmin/dashboard" },
      { icon: "dashboard", label: "Admin DB", href: "/admin/dashboard" }
    );
  } else if (user.role === Role.ADMIN) {
    navItems.push(
      { icon: "dashboard", label: "Admin DB", href: "/admin/dashboard" }
    );
  }

  navItems.push(
    { icon: "dashboard", label: "Supervisor DB", href: "/supervisor/dashboard" },
    { icon: "reports", label: "Reports", href: "/supervisor/reports" },
    { icon: "profile", label: "Profile", href: "/supervisor/profile" },
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="flex min-h-screen">
        <Sidebar navItems={navItems} userName={user.name} rejectedCount={rejectedCount} />
        <div className="min-w-0 flex-1">
          <Header
            breadcrumbs={["MANJUMMEL", "SUPERVISOR"]}
            user={{ name: user.name, role: user.role }}
            navItems={navItems}
            rejectedCount={rejectedCount}
          />
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
