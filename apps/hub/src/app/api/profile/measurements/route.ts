import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { MeasurementsPayload } from "@zmall/shared";

import { getCurrentUser } from "~/server/auth/session";
import { prisma } from "~/server/db/client";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = MeasurementsPayload.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const { pose_measurements, body_shape_class, measurement_confidence, skin_tone } =
    parsed.data;

  const skinToneValue =
    skin_tone === null ? Prisma.DbNull : (skin_tone as Prisma.InputJsonValue);

  const profile = await prisma.bodyProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      measurementsJson: pose_measurements as unknown as Prisma.InputJsonValue,
      bodyShapeClass: body_shape_class,
      measurementConfidence: measurement_confidence,
      skinTone: skinToneValue,
    },
    update: {
      measurementsJson: pose_measurements as unknown as Prisma.InputJsonValue,
      bodyShapeClass: body_shape_class,
      measurementConfidence: measurement_confidence,
      skinTone: skinToneValue,
    },
  });

  return NextResponse.json({
    id: profile.id,
    body_shape_class: profile.bodyShapeClass,
    measurement_confidence: profile.measurementConfidence,
    pose_measurements: profile.measurementsJson,
    skin_tone: profile.skinTone,
    created_at: profile.createdAt.toISOString(),
    updated_at: profile.updatedAt.toISOString(),
  });
}
