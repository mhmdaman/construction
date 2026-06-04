"use server";

import { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { createSiteSchema } from "@/lib/validations";

import { fail, ok, parseInput, requireOrgId, requireSession, revalidateApp } from "./_utils";
import type { AuthSession } from "./_utils";

const siteRevalidatePaths = ["/", "/sites", "/dashboard"];

async function getScopedSite(siteId: string, orgId: string) {
  return db.site.findFirst({
    where: { id: siteId, orgId },
    select: { id: true, orgId: true },
  });
}

async function getManageableSite(siteId: string, session: AuthSession) {
  const site = await db.site.findUnique({
    where: { id: siteId },
    select: { id: true, orgId: true },
  });
  if (!site) return null;

  if (session.user.role !== Role.SUPER_ADMIN && site.orgId !== session.user.orgId) {
    return null;
  }

  return site;
}

export async function createSite(formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.ADMIN, Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const input = parseInput(createSiteSchema, formData);
  if (!input.success) return input;

  const scopedOrgId =
    session.data.user.role === Role.SUPER_ADMIN
      ? input.data.orgId
      : session.data.user.orgId;

  if (!scopedOrgId) return fail("Organisation is required");

  const supervisorIds = formData instanceof FormData ? (formData.getAll("supervisorIds") as string[]) : [];

  const site = await db.site.create({
    data: {
      name: input.data.name,
      location: input.data.location ?? null,
      orgId: scopedOrgId,
      supervisors: {
        create: supervisorIds.map((id) => ({ supervisorId: id })),
      },
    },
  });

  revalidateApp(siteRevalidatePaths);
  return ok(site);
}

export async function updateSite(siteId: string, formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.ADMIN, Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const orgId = session.data.user.role === Role.SUPER_ADMIN ? null : requireOrgId(session.data);
  if (orgId && !orgId.success) return orgId;

  const input = parseInput(createSiteSchema, formData);
  if (!input.success) return input;

  const site = session.data.user.role === Role.SUPER_ADMIN
    ? await getManageableSite(siteId, session.data)
    : await getScopedSite(siteId, orgId!.data);
  if (!site) return fail("Site not found");

  const supervisorIds = formData instanceof FormData ? (formData.getAll("supervisorIds") as string[]) : [];

  const updated = await db.$transaction(async (tx) => {
    const s = await tx.site.update({
      where: { id: siteId },
      data: {
        name: input.data.name,
        location: input.data.location ?? null,
      },
    });

    await tx.siteSupervisor.deleteMany({ where: { siteId } });
    if (supervisorIds.length > 0) {
      await tx.siteSupervisor.createMany({
        data: supervisorIds.map((id) => ({ siteId, supervisorId: id })),
        skipDuplicates: true,
      });
    }
    return s;
  });

  revalidateApp([...siteRevalidatePaths, `/sites/${siteId}`]);
  return ok(updated);
}

export async function toggleSiteActive(siteId: string) {
  const session = await requireSession([Role.ADMIN, Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const orgId = session.data.user.role === Role.SUPER_ADMIN ? null : requireOrgId(session.data);
  if (orgId && !orgId.success) return orgId;

  const site = session.data.user.role === Role.SUPER_ADMIN
    ? await db.site.findUnique({ where: { id: siteId }, select: { isActive: true } })
    : await db.site.findFirst({
        where: { id: siteId, orgId: orgId!.data },
        select: { isActive: true },
      });
  if (!site) return fail("Site not found");

  const updated = await db.site.update({
    where: { id: siteId },
    data: { isActive: !site.isActive },
  });

  revalidateApp([...siteRevalidatePaths, `/sites/${siteId}`]);
  return ok(updated);
}

export async function getSitesByOrg(orgId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  if (session.data.user.role === Role.ADMIN && session.data.user.orgId !== orgId) {
    return fail("You do not have access to this organisation");
  }

  const sites = await db.site.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { supervisors: true },
      },
    },
  });

  return ok(sites);
}

export async function assignSupervisors(siteId: string, supervisorIds: string[]) {
  const session = await requireSession([Role.ADMIN, Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const orgId = session.data.user.role === Role.SUPER_ADMIN ? null : requireOrgId(session.data);
  if (orgId && !orgId.success) return orgId;

  const site = session.data.user.role === Role.SUPER_ADMIN
    ? await getManageableSite(siteId, session.data)
    : await getScopedSite(siteId, orgId!.data);
  if (!site) return fail("Site not found");

  const supervisors = await db.user.findMany({
    where: {
      id: { in: supervisorIds },
      orgId: site.orgId,
      role: Role.SUPERVISOR,
      isActive: true,
    },
    select: { id: true },
  });

  if (supervisors.length !== supervisorIds.length) {
    return fail("One or more supervisors are invalid");
  }

  const assigned = await db.$transaction(async (tx) => {
    await tx.siteSupervisor.deleteMany({ where: { siteId } });
    if (supervisorIds.length > 0) {
      await tx.siteSupervisor.createMany({
        data: supervisorIds.map((supervisorId) => ({ siteId, supervisorId })),
        skipDuplicates: true,
      });
    }

    return tx.site.findUnique({
      where: { id: siteId },
      include: {
        supervisors: {
          include: {
            supervisor: {
              select: { id: true, name: true, email: true, role: true, isActive: true },
            },
          },
        },
      },
    });
  });

  revalidateApp([...siteRevalidatePaths, `/sites/${siteId}`]);
  return ok(assigned);
}

export async function getSiteWithSupervisors(siteId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN, Role.SUPERVISOR]);
  if (!session.success) return session;

  const site = await db.site.findUnique({
    where: { id: siteId },
    include: {
      supervisors: {
        include: {
          supervisor: {
            select: { id: true, name: true, email: true, role: true, isActive: true },
          },
        },
      },
    },
  });

  if (!site) return fail("Site not found");
  if (session.data.user.role !== Role.SUPER_ADMIN && site.orgId !== session.data.user.orgId) {
    return fail("Site not found");
  }
  if (
    session.data.user.role === Role.SUPERVISOR &&
    !site.supervisors.some((assignment) => assignment.supervisorId === session.data.user.id)
  ) {
    return fail("Site not found");
  }

  return ok(site);
}

export async function getSupervisorSites(supervisorId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN, Role.SUPERVISOR]);
  if (!session.success) return session;

  if (session.data.user.role === Role.SUPERVISOR && session.data.user.id !== supervisorId) {
    return fail("You can only access your own sites");
  }

  const supervisor = await db.user.findUnique({
    where: { id: supervisorId },
    select: { orgId: true },
  });
  if (!supervisor) return fail("Supervisor not found");

  if (session.data.user.role === Role.ADMIN && supervisor.orgId !== session.data.user.orgId) {
    return fail("Supervisor not found");
  }

  const assignments = await db.siteSupervisor.findMany({
    where: { supervisorId },
    orderBy: { assignedAt: "desc" },
    include: { site: true },
  });

  return ok(assignments.map((assignment) => assignment.site));
}
