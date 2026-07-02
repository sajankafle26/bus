import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for NextAuth v5 session cookie (authjs.* prefix)
  const hasSession = request.cookies.getAll().some(
    (c) =>
      c.name === "authjs.session-token" ||
      c.name === "__Secure-authjs.session-token" ||
      c.name === "next-auth.session-token" ||
      c.name === "__Secure-next-auth.session-token"
  );

  // Protect dashboard routes — redirect to /login if no session
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/operator") ||
    pathname.startsWith("/driver") ||
    pathname.startsWith("/counter") ||
    pathname.startsWith("/passenger")
  ) {
    if (!hasSession) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/operator/:path*", "/driver/:path*", "/counter/:path*", "/passenger/:path*"],
};
