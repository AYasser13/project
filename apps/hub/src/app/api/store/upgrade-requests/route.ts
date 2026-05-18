import { NextResponse } from "next/server";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

// POST /api/store/upgrade-request — store owner submits upgrade request
export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: user.id },
      select: { id: true, plan: true },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    if (store.plan === "PRO") {
      return NextResponse.json(
        { error: "Already on PRO plan" },
        { status: 400 },
      );
    }

    // Upsert — one pending request per store at a time
    const existing = await prisma.upgradeRequest.findFirst({
      where: { storeId: store.id },
    });

    if (existing) {
      return NextResponse.json({ message: "Request already pending" });
    }

    await prisma.upgradeRequest.create({ data: { storeId: store.id } });

    return NextResponse.json({ message: "Upgrade request sent" });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}

// GET /api/store/upgrade-request — check if current store has a pending request
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: user.id },
      select: { id: true },
    });

    if (!store) {
      return NextResponse.json({ pending: false });
    }

    const req = await prisma.upgradeRequest.findFirst({
      where: { storeId: store.id },
    });

    return NextResponse.json({ pending: !!req });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json({ pending: false });
    }
    throw err;
  }
}
