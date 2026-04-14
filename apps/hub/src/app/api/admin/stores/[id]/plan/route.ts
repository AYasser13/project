import { NextResponse } from "next/server";

import { UpdateStorePlanRequest } from "@zmall/shared";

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

  const parsed = UpdateStorePlanRequest.safeParse(body);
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

    const oldPlan = store.plan;
    const newPlan = parsed.data.plan;

    const updated = await prisma.store.update({
      where: { id: storeId },
      data: {
        plan: newPlan,
        planUpdatedAt: new Date(),
        ...(oldPlan !== newPlan ? { planStartedAt: new Date() } : {}),
      },
      select: {
        id: true,
        name: true,
        plan: true,
        subscriptionStatus: true,
        planStartedAt: true,
        planUpdatedAt: true,
      },
    });

    await writeAuditLog({
      adminId: admin.id,
      action: `plan_change_${oldPlan}_to_${newPlan}`,
      targetType: "store",
      targetId: storeId,
      details: `Plan changed from ${oldPlan} to ${newPlan}`,
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      plan: updated.plan,
      subscription_status: updated.subscriptionStatus,
      plan_started_at: updated.planStartedAt.toISOString(),
      plan_updated_at: updated.planUpdatedAt.toISOString(),
    });
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
