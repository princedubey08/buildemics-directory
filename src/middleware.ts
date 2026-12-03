import { NextResponse, type NextMiddleware } from "next/server";
import { legacySlugPattern } from "./lib/profile-slug.mjs";
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const guard = NextAuth(authConfig).auth as unknown as NextMiddleware;

const middleware: NextMiddleware = (request, event) => {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/students/")) {
    const slug = pathname.slice("/students/".length);
    if (!legacySlugPattern.test(slug)) return NextResponse.next();
    const target = request.nextUrl.clone();
    target.pathname = `/api/profile-redirect/${slug}`;
    return NextResponse.rewrite(target);
  }
  return guard(request, event);
};

export default middleware;
export const config = { runtime: "nodejs", matcher: ["/dashboard/:path*", "/admin/:path*", "/students/:slug"] };
