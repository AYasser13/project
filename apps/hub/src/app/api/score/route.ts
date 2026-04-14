import { NextResponse } from "next/server";

import { RawProductPayload } from "@zmall/shared";

import { getCurrentUserScore } from "~/server/auth/session";
import { prisma } from "~/server/db/client";
import {
  getStoreByPublicKey,
  isStoreActive,
  serviceInactiveResponse,
} from "~/server/plan/plan.service";
import { normalizeProduct } from "~/server/product-data/normalize";
import { computeScore, type UserFingerprint } from "~/server/scoring/engine";

export async function POST(request: Request) {
  console.log("ghfg")
  const start = performance.now();

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = RawProductPayload.safeParse(body);
  console.log("it should contain token" , body)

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
    const user = await getCurrentUserScore(raw.token);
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
      // if the user is not login in
    }else {
      const res = NextResponse.json({ error: "You need to login" },{ status: 401 },);
      res.headers.set("Access-Control-Allow-Origin", "*");
      console.log("he is not authorized")
      return res
    }
  } catch {
    // If auth or DB fails, proceed without fingerprint (safe fallback)
  }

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

  const res = NextResponse.json({
      ...result,
      response_time_ms: elapsed,
      store_plan: storePlan,});
  
    res.headers.set("Access-Control-Allow-Origin", "*");
    return res
}

export async function OPTIONS() {
  const res = new NextResponse(null, { status: 204 });

  res.headers.set("Access-Control-Allow-Origin", "*");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type");

  return res;
}