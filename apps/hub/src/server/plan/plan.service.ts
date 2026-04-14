import { NextResponse } from "next/server";

import {
  type PlanTypeT,
  type PlanFeatureT,
  type PlanSubscriptionStatusT,
  hasFeature,
} from "@zmall/shared";

import { prisma } from "~/server/db/client";

export interface StoreWithPlan {
  id: string;
  plan: PlanTypeT;
  subscriptionStatus: PlanSubscriptionStatusT;
}

export async function getStoreByPublicKey(
  storeId: string,
): Promise<StoreWithPlan | null> {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true, plan: true, subscriptionStatus: true },
  });
  if (!store) return null;
  return store as StoreWithPlan;
}

export function isStoreActive(store: StoreWithPlan): boolean {
  return store.subscriptionStatus === "ACTIVE";
}

export function storeHasFeature(
  store: StoreWithPlan,
  feature: PlanFeatureT,
): boolean {
  return hasFeature(store.plan, feature);
}

export function planRestrictedResponse(
  feature: PlanFeatureT,
  requiredPlan: PlanTypeT = "PRO",
): NextResponse {
  return NextResponse.json(
    {
      error: `This feature requires the ${requiredPlan} plan.`,
      code: "PLAN_RESTRICTED",
      required_plan: requiredPlan,
      feature,
    },
    { status: 403 },
  );
}

export function serviceInactiveResponse(): NextResponse {
  return NextResponse.json(
    { error: "Service inactive. Store subscription is paused or canceled." },
    { status: 403 },
  );
}
