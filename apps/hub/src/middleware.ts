import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

import type { NextRequest } from "next/server";

const USER_COOKIE = "zmall_session";
const ADMIN_COOKIE = "zmall_admin_session";

// Routes called cross-origin by the widget loader
const WIDGET_API_PATHS = ["/api/score", "/api/events", "/api/profile/events", "/api/feedback"];

function withCors(response: NextResponse, origin: string): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}

const USER_PROTECTED_PATHS = [
  "/onboarding/camera",
  "/profile",
  "/store/signup",
  "/store/dashboard",
];

const ADMIN_PROTECTED_PREFIX = "/admin";
const ADMIN_PUBLIC_PATHS = ["/admin/login"];

function getUserSecret(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (!raw) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(raw);
}

function getAdminSecret(): Uint8Array {
  const raw = process.env.AUTH_SECRET;
  if (!raw) throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(raw + "_admin");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const origin = request.headers.get("origin") ?? "*";

  // Handle CORS for widget-facing API routes
  if (WIDGET_API_PATHS.some((p) => pathname.startsWith(p))) {
    if (request.method === "OPTIONS") {
      return withCors(new NextResponse(null, { status: 204 }), origin);
    }
    // For actual requests, Next.js will handle the route — we attach CORS headers after
    const response = NextResponse.next();
    return withCors(response, origin);
  }

  // --- Admin route protection ---
  if (
    pathname.startsWith(ADMIN_PROTECTED_PREFIX) &&
    !ADMIN_PUBLIC_PATHS.includes(pathname)
  ) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    try {
      const { payload } = await jwtVerify(token, getAdminSecret());
      if (payload.role !== "admin") throw new Error("Not admin");
      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // --- User route protection ---
  const isUserProtected = USER_PROTECTED_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
  if (!isUserProtected) return NextResponse.next();

  const token = request.cookies.get(USER_COOKIE)?.value;
  if (!token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    await jwtVerify(token, getUserSecret());
    return NextResponse.next();
  } catch {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    "/api/score",
    "/api/events",
    "/api/profile/events",
    "/api/feedback",
    "/api/feedback/token",
    "/onboarding/camera",
    "/profile",
    "/store/signup",
    "/store/dashboard/:path*",
    "/admin/dashboard/:path*",
    "/admin/users/:path*",
    "/admin/stores/:path*",
    "/admin/subscriptions/:path*",
    "/admin/settings/:path*",
    "/admin/dashboard",
    "/admin/users",
    "/admin/stores",
    "/admin/subscriptions",
    "/admin/settings",
  ],
};
