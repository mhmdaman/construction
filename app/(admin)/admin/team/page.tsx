import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { SupervisorDialog, ToggleUserButton } from "@/components/admin/AdminActions";

import { TeamClientTable } from "./client";

export default async function AdminTeamPage() {
  const session = await auth();
  const orgId = session?.user?.orgId;
  if (!orgId) return null;

  const supervisors = await db.user.findMany({
    where: { orgId, role: Role.SUPERVISOR },
    orderBy: { createdAt: "desc" },
    include: {
      supervisorSites: {
        include: { site: { select: { name: true } } },
      },
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="TEAM"
        subtitle={`${supervisors.length} SUPERVISORS`}
        breadcrumb="ADMIN / TEAM"
        actions={<SupervisorDialog orgId={orgId} />}
      />
      <TeamClientTable data={supervisors} orgId={orgId} />
    </div>
  );
}

