import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Edge-compatible middleware — uses authConfig which does NOT
 * import Prisma, so it runs fine in the Next.js Edge runtime.
 */
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  /*
   * Match all routes EXCEPT:
   *  - _next/static  (static files)
   *  - _next/image   (image optimisation)
   *  - favicon.ico
   *  - public folder assets (png, jpg, svg, etc.)
   */
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
