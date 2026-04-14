import { NextResponse } from "next/server";

import { clearAdminSessionCookie } from "~/server/admin/jwt";

export async function POST() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
