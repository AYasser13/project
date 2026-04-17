"use server";
import { NextResponse } from "next/server";

import { clearSessionCookie } from "~/server/auth/jwt";
import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
