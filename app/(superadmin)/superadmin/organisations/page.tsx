import Link from "next/link";
import { Suspense } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { TableSkeleton } from "@/components/ui/LoadingSkeleton";
import {
  OrganisationDialog,
  ToggleOrgButton,
} from "@/components/superadmin/SuperAdminActions";

import { OrganisationsClientTable } from "./client";

async function OrganisationsTable() {
  const orgs = await db.organisation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      users: { select: { role: true } },
      sites: { select: { id: true } },
    },
  });

  const rows = orgs.map((org) => ({
    id: org.id,
    name: org.name,
    address: org.address,
    logoUrl: org.logoUrl,
    admins: org.users.filter((user) => user.role === Role.ADMIN).length,
    supervisors: org.users.filter((user) => user.role === Role.SUPERVISOR).length,
    sites: org.sites.length,
    isActive: org.isActive,
  }));

  return <OrganisationsClientTable data={rows} />;
}

export default function SuperAdminOrganisationsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="ORGANISATIONS"
        breadcrumb="SUPER ADMIN / ORGANISATIONS"
        actions={<OrganisationDialog />}
      />
      <Suspense fallback={<TableSkeleton />}>
        <OrganisationsTable />
      </Suspense>
    </div>
  );
}
