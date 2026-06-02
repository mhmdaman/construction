import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Role } from "@prisma/client";

/**
 * Root page — immediately redirects authenticated users to the dashboard,
 * and unauthenticated users to the login page.
 * The middleware also handles this, but this acts as a fallback.
 */
export default async function RootPage() {
  const session = await auth();

  if (session?.user) {
    if (session.user.role === Role.SUPER_ADMIN) {
      redirect("/superadmin/dashboard");
    }

    if (session.user.role === Role.SUPERVISOR) {
      redirect("/supervisor/dashboard");
    }

    redirect("/admin/dashboard");
  }

  redirect("/login");
}
