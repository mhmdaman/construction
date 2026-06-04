import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  session: { strategy: "jwt" },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAuthPage = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/signup");
      const isApiAuth = nextUrl.pathname.startsWith("/api/auth");

      if (isAuthPage || isApiAuth) return true;
      if (isLoggedIn) return true;
      return false;
    },

    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.orgId = user.orgId;
        if (user.name) token.name = user.name;
        if (user.email) token.email = user.email;
      }
      return token;
    },

    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.orgId = token.orgId;
      }
      return session;
    },
  },

  providers: [],
} satisfies NextAuthConfig;