import { NextResponse } from "next/server";

import { UpdateStoreStatusRequest } from "@zmall/shared";

import { getCurrentAdmin } from "~/server/admin/session";
import { writeAuditLog } from "~/server/admin/audit";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id: storeId } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = UpdateStoreStatusRequest.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  try {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const updated = await prisma.store.update({
      where: { id: storeId },
      data: {
        subscriptionStatus: parsed.data.status,
        planUpdatedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        plan: true,
        subscriptionStatus: true,
      },
    });

    await writeAuditLog({
      adminId: admin.id,
      action: `status_change_to_${parsed.data.status}`,
      targetType: "store",
      targetId: storeId,
      details: parsed.data.reason ?? null,
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      plan: updated.plan,
      subscription_status: updated.subscriptionStatus,
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
