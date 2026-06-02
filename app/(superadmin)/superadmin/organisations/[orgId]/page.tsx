import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  OrgDetailTabs,
  type OrgDetailSite,
  type OrgDetailUser,
} from "@/components/superadmin/OrgDetailTabs";

type OrgDetailPageProps = {
  params: { orgId: string };
};

function statusBadge(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

export default async function SuperAdminOrganisationDetailPage({ params }: OrgDetailPageProps) {
  const [org, organisations] = await Promise.all([
    db.organisation.findUnique({
      where: { id: params.orgId },
      include: {
        users: {
          orderBy: { createdAt: "desc" },
          include: {
            supervisorSites: {
              include: { site: { select: { name: true } } },
            },
          },
        },
        sites: {
          orderBy: { createdAt: "desc" },
          include: {
            supervisors: {
              include: { supervisor: { select: { name: true } } },
            },
          },
        },
      },
    }),
    db.organisation.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!org) notFound();

  const users: OrgDetailUser[] = org.users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    orgId: user.orgId,
    isActive: user.isActive,
    assignedSites: user.supervisorSites.map((assignment) => assignment.site.name),
  }));

  const admins = users.filter((user) => user.role === Role.ADMIN);
  const supervisors = users.filter((user) => user.role === Role.SUPERVISOR);

  const sites: OrgDetailSite[] = org.sites.map((site) => ({
    id: site.id,
    name: site.name,
    location: site.location,
    isActive: site.isActive,
    supervisors: site.supervisors.map((assignment) => assignment.supervisor.name),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title={org.name}
        breadcrumb="SUPER ADMIN / ORGANISATIONS"
        actions={
          <Link
            href="/superadmin/organisations"
            className="inline-flex h-9 items-center gap-2 border border-[#222] px-3 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        }
      />

      <section className="grid gap-4 border border-[#222] bg-[#111] p-4 md:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#666]">Address</p>
          <p className="mt-2 text-sm text-[#ccc]">{org.address ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-[#666]">Created</p>
          <p className="mt-2 text-sm text-[#ccc]">{formatDate(org.createdAt)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-[#666]">Status</p>
          <div className="mt-2">{statusBadge(org.isActive)}</div>
        </div>
      </section>

      <OrgDetailTabs
        orgId={org.id}
        organisations={organisations}
        admins={admins}
        supervisors={supervisors}
        sites={sites}
      />
    </div>
  );
}
