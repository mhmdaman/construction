import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * Root page — immediately redirects authenticated users to the dashboard,
 * and unauthenticated users to the login page.
 * The middleware also handles this, but this acts as a fallback.
 */
export default async function RootPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  redirect("/login");
}
