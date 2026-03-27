import { NextResponse } from "next/server";

import { clearSessionCookie } from "~/server/auth/jwt";

export async function POST() {
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
