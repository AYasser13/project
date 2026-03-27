import { NextResponse } from "next/server";

import { DomainsRequest } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId: user.id },
    });
    if (!store) {
      return NextResponse.json({ error: "No store found" }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = DomainsRequest.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Validation failed" },
        { status: 400 },
      );
    }

    const { domains } = parsed.data;

    await prisma.$transaction([
      prisma.storeDomain.deleteMany({ where: { storeId: store.id } }),
      prisma.storeDomain.createMany({
        data: domains.map((d) => ({ storeId: store.id, domain: d })),
      }),
    ]);

    const updated = await prisma.storeDomain.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      domains: updated.map((d) => ({
        id: d.id,
        domain: d.domain,
        created_at: d.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
