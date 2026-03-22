import { NextRequest, NextResponse } from "next/server";

/**
 * Domain-based routing:
 * - letterbridge.com (or www.letterbridge.com) → /letterbridge pages
 * - inksent.com (or www.inksent.com) → / pages (default, no rewrite needed)
 *
 * Path-based routing still works for the Railway subdomain and local dev.
 */
export function middleware(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const hostname = host.split(":")[0]; // strip port for local dev
  const { pathname } = req.nextUrl;

  // If visitor is on letterbridge.com and NOT already on a /letterbridge path,
  // rewrite to /letterbridge so they see the LetterBridge site at the root.
  if (
    (hostname === "letterbridge.com" || hostname === "www.letterbridge.com") &&
    !pathname.startsWith("/letterbridge")
  ) {
    const url = req.nextUrl.clone();
    url.pathname = `/letterbridge${pathname}`;
    return NextResponse.rewrite(url);
  }

  // If visitor is on inksent.com hitting /letterbridge paths, redirect them
  // to letterbridge.com instead.
  if (
    (hostname === "inksent.com" || hostname === "www.inksent.com") &&
    pathname.startsWith("/letterbridge")
  ) {
    return NextResponse.redirect(
      `https://letterbridge.com${pathname.replace("/letterbridge", "") || "/"}`
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except static files and Next.js internals
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
