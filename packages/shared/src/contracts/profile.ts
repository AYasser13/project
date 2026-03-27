import { z } from "zod/v4";

export const PoseMeasurements = z.object({
  shoulder_width_ratio: z.number(),
  hip_width_ratio: z.number(),
  torso_ratio: z.number(),
  shoulder_to_hip_ratio: z.number(),
  left_arm_ratio: z.number(),
  right_arm_ratio: z.number(),
  left_leg_ratio: z.number(),
  right_leg_ratio: z.number(),
});
export type PoseMeasurements = z.infer<typeof PoseMeasurements>;

export const SkinTone = z.object({
  avg_rgb: z.tuple([z.number(), z.number(), z.number()]),
  tone_category: z.string(),
});
export type SkinTone = z.infer<typeof SkinTone>;

export const BodyShapeClass = z.enum([
  "athletic",
  "rectangle",
  "triangle",
  "inverted_triangle",
  "round",
  "other",
]);
export type BodyShapeClass = z.infer<typeof BodyShapeClass>;

export const MeasurementsPayload = z.object({
  pose_measurements: PoseMeasurements,
  body_shape_class: BodyShapeClass,
  measurement_confidence: z.number().min(0).max(1),
  skin_tone: SkinTone.nullable(),
  no_image_saved: z.literal(true),
});
export type MeasurementsPayload = z.infer<typeof MeasurementsPayload>;

export const ProfileMeResponse = z.object({
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    created_at: z.string(),
  }),
  body_profile: z
    .object({
      id: z.string(),
      body_shape_class: z.string(),
      measurement_confidence: z.number(),
      pose_measurements: PoseMeasurements,
      skin_tone: SkinTone.nullable(),
      created_at: z.string(),
      updated_at: z.string(),
    })
    .nullable(),
});
export type ProfileMeResponse = z.infer<typeof ProfileMeResponse>;
