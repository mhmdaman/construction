import { auth } from "@/auth";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import type { Session } from "next-auth";
import type { z } from "zod";

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type AuthSession = Session & {
  user: NonNullable<Session["user"]> & {
    id: string;
    role: Role;
    orgId: string | null;
  };
};

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function fail<T = never>(error: string): ActionResult<T> {
  return { success: false, error };
}

export function inputToObject(input: FormData | Record<string, unknown>): Record<string, unknown> {
  if (!(input instanceof FormData)) return input;

  const output: Record<string, unknown> = {};
  input.forEach((value, key) => {
    output[key] = value;
  });
  return output;
}

export function parseInput<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  input: FormData | Record<string, unknown>,
): ActionResult<z.output<TSchema>> {
  const parsed = schema.safeParse(inputToObject(input));
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  }
  return ok(parsed.data);
}

export async function requireSession(roles?: Role[]): Promise<ActionResult<AuthSession>> {
  const session = await auth();
  if (!session?.user?.id) {
    return fail("You must be signed in");
  }

  const typedSession = session as AuthSession;
  if (roles && !roles.includes(typedSession.user.role)) {
    return fail("You do not have permission to perform this action");
  }

  return ok(typedSession);
}

export function requireOrgId(session: AuthSession): ActionResult<string> {
  if (!session.user.orgId) {
    return fail("Your account is not linked to an organisation");
  }
  return ok(session.user.orgId);
}

export function revalidateApp(paths: string[] = ["/"]) {
  paths.forEach((path) => revalidatePath(path));
}
