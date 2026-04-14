import { z } from "zod/v4";

// --- Enums ---

export const PlanType = z.enum(["FREE", "PRO"]);
export type PlanType = z.infer<typeof PlanType>;

export const PlanSubscriptionStatus = z.enum(["ACTIVE", "PAUSED", "CANCELED"]);
export type PlanSubscriptionStatus = z.infer<typeof PlanSubscriptionStatus>;

// --- Feature keys ---

export const PlanFeature = z.enum([
  "analytics",
  "branding_removal",
  "saved_items",
  "feedback_details",
  "high_risk_alerts",
  "custom_theme",
  "priority_support",
]);
export type PlanFeature = z.infer<typeof PlanFeature>;

// --- Feature matrix ---

export const PLAN_FEATURES: Record<PlanType, Set<PlanFeature>> = {
  FREE: new Set<PlanFeature>([]),
  PRO: new Set<PlanFeature>([
    "analytics",
    "branding_removal",
    "saved_items",
    "feedback_details",
    "high_risk_alerts",
    "custom_theme",
    "priority_support",
  ]),
};

export function hasFeature(plan: PlanType, feature: PlanFeature): boolean {
  return PLAN_FEATURES[plan].has(feature);
}

// --- Admin API schemas ---

export const UpdateStorePlanRequest = z.object({
  plan: PlanType,
});
export type UpdateStorePlanRequest = z.infer<typeof UpdateStorePlanRequest>;

export const UpdateStoreStatusRequest = z.object({
  status: PlanSubscriptionStatus,
  reason: z.string().max(500).optional(),
});
export type UpdateStoreStatusRequest = z.infer<typeof UpdateStoreStatusRequest>;

// --- Plan info response (for store dashboard) ---

export const StorePlanInfo = z.object({
  plan: PlanType,
  subscription_status: PlanSubscriptionStatus,
  plan_started_at: z.string(),
  plan_updated_at: z.string(),
  features: z.array(PlanFeature),
});
export type StorePlanInfo = z.infer<typeof StorePlanInfo>;

// --- Plan-restricted error ---

export const PlanRestrictedError = z.object({
  error: z.string(),
  code: z.literal("PLAN_RESTRICTED"),
  required_plan: PlanType,
  feature: PlanFeature,
});
export type PlanRestrictedError = z.infer<typeof PlanRestrictedError>;
