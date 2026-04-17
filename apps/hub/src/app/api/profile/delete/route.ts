import { NextResponse } from "next/server";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await prisma.user.delete({ where: { id: user.id } });

  return NextResponse.json({ success: true });
}
