import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/login", "/register"];

// Cheap gate: no cookie → login page. The session itself is verified server-side.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!req.cookies.has("fontbox_session") && !PUBLIC.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  // API routes authenticate themselves — and must skip middleware, which would cap
  // request bodies at 10 MB and truncate large font uploads.
  matcher: ["/((?!api/|_next/|favicon|icon|.*\\.(?:svg|png|jpg|ico|webmanifest)$).*)"]
};
