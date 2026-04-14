import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

import type { NextRequest } from "next/server";

const USER_COOKIE = "zmall_session";
const ADMIN_COOKIE = "zmall_admin_session";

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
