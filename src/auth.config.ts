import type { NextAuthConfig, DefaultSession } from "next-auth";
import { isAdminEmail } from "@/lib/env";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & { id: string; role: "admin" | "student" };
  }
}

export const authConfig = {
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.verifiedGoogle === true && isAdminEmail(token.email) ? "admin" : "student";
      return session;
    },
    authorized({ auth, request }) {
      if (!auth?.user) return false;
      if (request.nextUrl.pathname.startsWith("/admin") && auth.user.role !== "admin") {
        return Response.redirect(new URL("/dashboard", process.env.AUTH_URL || request.url));
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
