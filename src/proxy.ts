import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Fast cookie check only; every protected page also verifies the session on the server.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // /staff isn't listed: its pages check access themselves, because the playbook can be switched to public (PLAYBOOK_PUBLIC).
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
