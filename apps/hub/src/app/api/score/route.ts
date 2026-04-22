import { NextResponse } from "next/server";

import { RawProductPayload } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import {
  getStoreByPublicKey,
  isStoreActive,
  serviceInactiveResponse,
} from "~/server/plan/plan.service";
import { normalizeProduct } from "~/server/product-data/normalize";
import { computeScore, type UserFingerprint } from "~/server/scoring/engine";

export async function POST(request: Request) {
  const start = performance.now();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  console.log("the body we receive from the widget -> ", body);
  const parsed = RawProductPayload.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const raw = parsed.data;

  if (raw.store_id) {
    try {
      const store = await getStoreByPublicKey(raw.store_id);
      if (store && !isStoreActive(store)) {
        return serviceInactiveResponse();
      }
    } catch {
      /* proceed if lookup fails — graceful degradation */
    }
  }

  // S4: normalize
  const features = normalizeProduct(raw);

  // Load user fingerprint if authenticated (optional — widget may not have session)
  let fingerprint: UserFingerprint | null = null;
  try {
    const user = await getCurrentUser();
    console.log("the user we get from the session -> ", user);
    if (user) {
      const bp = await prisma.bodyProfile.findUnique({
        where: { userId: user.id },
      });
      if (bp) {
        const pm = bp.measurementsJson as Record<string, number>;
        fingerprint = {
          body_shape_class: bp.bodyShapeClass,
          measurement_confidence: bp.measurementConfidence,
          pose_measurements: {
            shoulder_width_ratio: pm.shoulder_width_ratio ?? 0,
            hip_width_ratio: pm.hip_width_ratio ?? 0,
            torso_ratio: pm.torso_ratio ?? 0,
            shoulder_to_hip_ratio: pm.shoulder_to_hip_ratio ?? 0,
          },
        };
      }
    }
  } catch {
    // If auth or DB fails, proceed without fingerprint (safe fallback)
  }
  console.log("the userFingerPrint how weant to get score ->" ,fingerprint)
  // S5: score
  const result = computeScore(features, fingerprint);

  const elapsed = Math.round(performance.now() - start);

  let storePlan = "FREE";
  if (raw.store_id) {
    try {
      const store = await getStoreByPublicKey(raw.store_id);
      if (store) storePlan = store.plan;
    } catch {
      /* fallback to FREE */
    }
  }

  return NextResponse.json({
    ...result,
    response_time_ms: elapsed,
    store_plan: storePlan,
  });
}
