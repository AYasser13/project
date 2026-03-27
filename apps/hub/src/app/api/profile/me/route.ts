import { NextResponse } from "next/server";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const bodyProfile = await prisma.bodyProfile.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      created_at: user.createdAt.toISOString(),
    },
    body_profile: bodyProfile
      ? {
          id: bodyProfile.id,
          body_shape_class: bodyProfile.bodyShapeClass,
          measurement_confidence: bodyProfile.measurementConfidence,
          pose_measurements: bodyProfile.measurementsJson,
          skin_tone: bodyProfile.skinTone,
          created_at: bodyProfile.createdAt.toISOString(),
          updated_at: bodyProfile.updatedAt.toISOString(),
        }
      : null,
  });
}
