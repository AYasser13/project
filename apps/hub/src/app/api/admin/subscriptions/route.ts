import { NextResponse } from "next/server";

import { UpdateSubscriptionRequest } from "@zmall/shared";

import { getCurrentAdmin } from "~/server/admin/session";
import { writeAuditLog } from "~/server/admin/audit";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = UpdateSubscriptionRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { store_id, status, reason } = parsed.data;

  try {
    const store = await prisma.store.findUnique({ where: { id: store_id } });
    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const updated = await prisma.store.update({
      where: { id: store_id },
      data: { subscriptionStatus: status },
      select: {
        id: true,
        name: true,
        subscriptionStatus: true,
        updatedAt: true,
      },
    });

    await writeAuditLog({
      adminId: admin.id,
      action: `subscription_${status}`,
      targetType: "store",
      targetId: store_id,
      details: reason ?? null,
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      subscription_status: updated.subscriptionStatus,
      updated_at: updated.updatedAt.toISOString(),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
