import { redirect } from "next/navigation";
import { Role } from "@prisma/client";

import { auth } from "@/auth";
import { Header } from "@/components/layout/Header";
import { Sidebar, type NavItem } from "@/components/layout/Sidebar";

async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== Role.SUPER_ADMIN) redirect("/login");

  return {
    id: session.user.id,
    name: session.user.name ?? "Super Admin",
    role: session.user.role,
  };
}

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSuperAdmin();
  const navItems: NavItem[] = [
    { icon: "dashboard", label: "Super Admin DB", href: "/superadmin/dashboard" },
    { icon: "dashboard", label: "Admin DB", href: "/admin/dashboard" },
    { icon: "dashboard", label: "Supervisor DB", href: "/supervisor/dashboard" },
    { icon: "organisations", label: "Organisations", href: "/superadmin/organisations" },
    { icon: "users", label: "Users", href: "/superadmin/users" },
    { icon: "settings", label: "Settings", href: "/superadmin/settings" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="flex min-h-screen">
        <Sidebar navItems={navItems} userName={user.name} headerLabel="SUPER ADMIN" />
        <div className="min-w-0 flex-1">
          <Header
            breadcrumbs={["MANJUMMEL", "SUPER ADMIN"]}
            user={{ name: user.name, role: user.role }}
            navItems={navItems}
            sidebarHeaderLabel="SUPER ADMIN"
          />
          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
