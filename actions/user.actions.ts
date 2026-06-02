"use server";

import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

import { db } from "@/lib/db";
import { changePasswordSchema, createUserSchema, updateUserSchema } from "@/lib/validations";

import { fail, ok, parseInput, requireOrgId, requireSession, revalidateApp } from "./_utils";

const userRevalidatePaths = ["/", "/users", "/dashboard"];

async function ensureEmailAvailable(email: string, excludeUserId?: string) {
  const existing = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing && existing.id !== excludeUserId) {
    return fail("Email is already in use");
  }

  return ok(true);
}

export async function createUser(formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  const input = parseInput(createUserSchema, formData);
  if (!input.success) return input;

  const creator = session.data.user;
  let orgId = input.data.orgId ?? creator.orgId;

  if (creator.role === Role.ADMIN) {
    const creatorOrgId = requireOrgId(session.data);
    if (!creatorOrgId.success) return creatorOrgId;
    if (input.data.role !== Role.SUPERVISOR) {
      return fail("Admins can only create supervisors");
    }
    orgId = creatorOrgId.data;
  }

  if (!orgId) return fail("Organisation is required");

  const emailAvailable = await ensureEmailAvailable(input.data.email);
  if (!emailAvailable.success) return emailAvailable;

  const passwordHash = await bcrypt.hash(input.data.password, 10);
  const user = await db.user.create({
    data: {
      name: input.data.name,
      email: input.data.email,
      passwordHash,
      role: input.data.role,
      orgId,
    },
    include: { org: { select: { name: true } } },
  });

  revalidateApp(userRevalidatePaths);
  return ok(user);
}

export async function updateUser(userId: string, formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  const input = parseInput(updateUserSchema, formData);
  if (!input.success) return input;

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, orgId: true, role: true },
  });
  if (!target) return fail("User not found");

  const actor = session.data.user;
  let orgId = input.data.orgId ?? target.orgId;
  const isSelfUpdate = actor.id === userId;

  if (actor.role === Role.ADMIN && !isSelfUpdate) {
    const actorOrgId = requireOrgId(session.data);
    if (!actorOrgId.success) return actorOrgId;
    if (target.orgId !== actorOrgId.data) return fail("User not found");
    if (input.data.role !== Role.SUPERVISOR) {
      return fail("Admins can only manage supervisors");
    }
    orgId = actorOrgId.data;
  }

  const emailAvailable = await ensureEmailAvailable(input.data.email, userId);
  if (!emailAvailable.success) return emailAvailable;

  const passwordData = input.data.password
    ? { passwordHash: await bcrypt.hash(input.data.password, 10) }
    : {};

  const user = await db.user.update({
    where: { id: userId },
    data: {
      name: input.data.name,
      email: input.data.email,
      role: isSelfUpdate ? target.role : input.data.role,
      orgId: isSelfUpdate ? target.orgId : orgId,
      ...passwordData,
    },
    include: { org: { select: { name: true } } },
  });

  revalidateApp([...userRevalidatePaths, `/users/${userId}`]);
  return ok(user);
}

export async function toggleUserActive(userId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { orgId: true, role: true, isActive: true },
  });
  if (!target) return fail("User not found");

  if (session.data.user.role === Role.ADMIN) {
    const orgId = requireOrgId(session.data);
    if (!orgId.success) return orgId;
    if (target.orgId !== orgId.data || target.role !== Role.SUPERVISOR) {
      return fail("User not found");
    }
  }

  const user = await db.user.update({
    where: { id: userId },
    data: { isActive: !target.isActive },
  });

  revalidateApp([...userRevalidatePaths, `/users/${userId}`]);
  return ok(user);
}

export async function getUsersByOrg(orgId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  if (session.data.user.role === Role.ADMIN && session.data.user.orgId !== orgId) {
    return fail("You do not have access to this organisation");
  }

  const users = await db.user.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: { org: { select: { name: true } } },
  });

  return ok(users);
}

export async function getAllUsers() {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { org: { select: { name: true } } },
  });

  return ok(users);
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const session = await requireSession();
  if (!session.success) return session;

  if (session.data.user.id !== userId) {
    return fail("You can only change your own password");
  }

  const input = parseInput(changePasswordSchema, {
    currentPassword,
    newPassword,
    confirmPassword: newPassword,
  });
  if (!input.success) return input;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!user) return fail("User not found");

  const passwordMatches = await bcrypt.compare(input.data.currentPassword, user.passwordHash);
  if (!passwordMatches) return fail("Current password is incorrect");

  const passwordHash = await bcrypt.hash(input.data.newPassword, 10);
  await db.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  revalidateApp(["/", "/settings"]);
  return ok({ changed: true });
}
