"use server";
import { NextResponse } from "next/server";

import { clearSessionCookie } from "~/server/auth/jwt";
import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: storeId } = await params;

  try {
    // Verify ownership before deleting
    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: { ownerId: true },
    });

    if (!store || store.ownerId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Delete store (cascades to StoreDomain + StoreIntegrationSettings),
    // then delete the owner user (cascades to BodyProfile, UserEvent, SavedItem, PurchaseRecord).
    await prisma.store.delete({ where: { id: storeId } });
    await prisma.user.delete({ where: { id: user.id } });
    await clearSessionCookie();

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
