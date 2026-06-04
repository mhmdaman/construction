import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { ManageSupervisorsDialog, SiteDialog, ToggleSiteButton } from "@/components/admin/AdminActions";

import { SitesClientTable } from "./client";

export default async function AdminSitesPage() {
  const session = await auth();
  const orgId = session?.user?.orgId;
  if (!orgId) return null;

  const [sites, supervisors] = await Promise.all([
    db.site.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
      include: {
        supervisors: {
          include: { supervisor: { select: { id: true, name: true, email: true } } },
        },
      },
    }),
    db.user.findMany({
      where: { orgId, role: Role.SUPERVISOR },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-4">
      <PageHeader title="SITES" subtitle={`${sites.length} TOTAL`} breadcrumb="ADMIN / SITES" actions={<SiteDialog supervisors={supervisors} />} />
      <SitesClientTable data={sites} supervisors={supervisors} />
    </div>
  );
}

