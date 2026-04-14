import { NextResponse } from "next/server";

import type { PlanTypeT, PlanFeatureT } from "@zmall/shared";
import { hasFeature } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import { isTableMissing, TABLE_MISSING_RESPONSE } from "~/server/db/errors";
import { planRestrictedResponse } from "~/server/plan/plan.service";
import { getStoreAnalytics } from "~/server/telemetry/queries";

export async function GET(request: Request) {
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
      return NextResponse.json(
        { error: "No store found for this account" },
        { status: 404 },
      );
    }

    const plan = store.plan as PlanTypeT;
    const feature: PlanFeatureT = "analytics";
    if (!hasFeature(plan, feature)) {
      return planRestrictedResponse(feature);
    }

    const url = new URL(request.url);
    const days = Math.min(
      Math.max(Number(url.searchParams.get("days")) || 30, 1),
      365,
    );

    const summary = await getStoreAnalytics(store.id, days);
    return NextResponse.json(summary);
  } catch (err) {
    if (isTableMissing(err)) {
      return NextResponse.json(TABLE_MISSING_RESPONSE, { status: 503 });
    }
    throw err;
  }
}
