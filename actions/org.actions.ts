"use server";

import { db } from "@/lib/db";
import { createOrgSchema } from "@/lib/validations";
import { Role } from "@prisma/client";

import { fail, ok, parseInput, requireSession, revalidateApp } from "./_utils";

export async function createOrg(formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const input = parseInput(createOrgSchema, formData);
  if (!input.success) return input;

  const org = await db.organisation.create({
    data: {
      name: input.data.name,
      address: input.data.address ?? null,
      logoUrl: input.data.logoUrl ?? null,
    },
  });
  revalidateApp(["/", "/organisations"]);
  return ok(org);
}

export async function updateOrg(orgId: string, formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const input = parseInput(createOrgSchema, formData);
  if (!input.success) return input;

  const org = await db.organisation.update({
    where: { id: orgId },
    data: {
      name: input.data.name,
      address: input.data.address ?? null,
      logoUrl: input.data.logoUrl ?? null,
    },
  });

  revalidateApp(["/", "/organisations", `/organisations/${orgId}`]);
  return ok(org);
}

export async function toggleOrgActive(orgId: string) {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const existing = await db.organisation.findUnique({
    where: { id: orgId },
    select: { isActive: true },
  });
  if (!existing) return fail("Organisation not found");

  const org = await db.organisation.update({
    where: { id: orgId },
    data: { isActive: !existing.isActive },
  });

  revalidateApp(["/", "/organisations", `/organisations/${orgId}`]);
  return ok(org);
}

export async function getAllOrgs() {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const orgs = await db.organisation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { users: true, sites: true },
      },
    },
  });

  return ok(orgs);
}

export async function getOrgById(orgId: string) {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const org = await db.organisation.findUnique({
    where: { id: orgId },
    include: {
      users: { orderBy: { createdAt: "desc" } },
      sites: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!org) return fail("Organisation not found");
  return ok(org);
}
