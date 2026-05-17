import { NextResponse } from "next/server";

import { getCurrentAdmin } from "~/server/admin/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

// GET /api/admin/upgrade-requests — list all pending upgrade requests
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const requests = await prisma.upgradeRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            plan: true,
            owner: { select: { name: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({
      requests: requests.map((r) => ({
        id: r.id,
        store_id: r.store.id,
        store_name: r.store.name,
        owner_name: r.store.owner.name,
        owner_email: r.store.owner.email,
        current_plan: r.store.plan,
        created_at: r.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
