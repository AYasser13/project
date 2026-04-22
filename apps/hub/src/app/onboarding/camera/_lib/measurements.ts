export interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

function dist(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function mid(a: Landmark, b: Landmark): Landmark {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

function round3(n: number): number {
  return Number.isFinite(n) ? Math.round(n * 1000) / 1000 : 0;
}

export type BodyShape =
  | "athletic"
  | "rectangle"
  | "triangle"
  | "inverted_triangle"
  | "round"
  | "other";

export interface DerivedRatios {
  shoulder_width_ratio: number;
  hip_width_ratio: number;
  torso_ratio: number;
  shoulder_to_hip_ratio: number;
  left_arm_ratio: number;
  right_arm_ratio: number;
  left_leg_ratio: number;
  right_leg_ratio: number;
}

export interface MeasurementResult {
  ratios: DerivedRatios;
  bodyShape: BodyShape;
  confidence: number;
}

// MediaPipe key landmarks
const KEY_INDICES: number[] = [0, 11, 12, 23, 24, 27, 28];

export function deriveMeasurements(
  landmarks: Landmark[]
): MeasurementResult {
  const nose = landmarks[0]!;
  const lShoulder = landmarks[11]!;
  const rShoulder = landmarks[12]!;
  const lElbow = landmarks[13]!;
  const rElbow = landmarks[14]!;
  const lWrist = landmarks[15]!;
  const rWrist = landmarks[16]!;
  const lHip = landmarks[23]!;
  const rHip = landmarks[24]!;
  const lKnee = landmarks[25]!;
  const rKnee = landmarks[26]!;
  const lAnkle = landmarks[27]!;
  const rAnkle = landmarks[28]!;

  const shoulderMid = mid(lShoulder, rShoulder);
  const hipMid = mid(lHip, rHip);
  const ankleMid = mid(lAnkle, rAnkle);

  // =========================
  // 🔥 IMPROVED BODY SCALE
  // =========================

  const upperBody = dist(shoulderMid, hipMid);
  const lowerBody = dist(hipMid, ankleMid);
  const bodyScale = upperBody + lowerBody || 1;

  // =========================
  // WIDTHS
  // =========================

  const shoulderWidth = dist(lShoulder, rShoulder);
  const hipWidth = dist(lHip, rHip) || 1;

  // 🔥 improved waist estimation
  const waistLeft: Landmark = {
    x: lHip.x * 0.6 + lShoulder.x * 0.4,
    y: lHip.y * 0.6 + lShoulder.y * 0.4,
  };

  const waistRight: Landmark = {
    x: rHip.x * 0.6 + rShoulder.x * 0.4,
    y: rHip.y * 0.6 + rShoulder.y * 0.4,
  };

  const waistWidth = dist(waistLeft, waistRight) || hipWidth;

  // =========================
  // LIMBS
  // =========================

  const leftArm =
    dist(lShoulder, lElbow) + dist(lElbow, lWrist);

  const rightArm =
    dist(rShoulder, rElbow) + dist(rElbow, rWrist);

  const leftLeg =
    dist(lHip, lKnee) + dist(lKnee, lAnkle);

  const rightLeg =
    dist(rHip, rKnee) + dist(rKnee, rAnkle);

  // =========================
  // RATIOS (IMPROVED)
  // =========================

  const shr = shoulderWidth / hipWidth;
  const whr = waistWidth / hipWidth;

  const ratios: DerivedRatios = {
    shoulder_width_ratio: round3(shoulderWidth / bodyScale),
    hip_width_ratio: round3(hipWidth / bodyScale),
    torso_ratio: round3(upperBody / bodyScale),
    shoulder_to_hip_ratio: round3(shr),
    left_arm_ratio: round3(leftArm / bodyScale),
    right_arm_ratio: round3(rightArm / bodyScale),
    left_leg_ratio: round3(leftLeg / bodyScale),
    right_leg_ratio: round3(rightLeg / bodyScale),
  };

  // =========================
  // BODY SHAPE SCORING
  // =========================

  const scores = {
    inverted_triangle:
      (shr - 1) * 0.6 + (1 - whr) * 0.4,

    triangle:
      (1 - shr) * 0.6 + (1 - whr) * 0.4,

    rectangle:
      (1 - Math.abs(shr - 1)) * 0.5 +
      (1 - Math.abs(whr - 0.9)) * 0.5,

    athletic:
      (1 - Math.abs(shr - 1)) * 0.4 +
      (1 - Math.abs(whr - 1)) * 0.6,

    round:
      (1 - whr) * 0.7 + (1 - shr) * 0.3,
  };

  const bodyShape = Object.entries(scores).reduce(
    (a, b) => (b[1] > a[1] ? b : a)
  )[0] as BodyShape;

  // =========================
  // CONFIDENCE
  // =========================

  let visSum = 0;
  for (const i of KEY_INDICES) {
    visSum += landmarks[i]?.visibility ?? 0;
  }

  const confidence =
    Math.round(
      Math.max(0, Math.min(1, visSum / KEY_INDICES.length)) * 100
    ) / 100;

  return {
    ratios,
    bodyShape,
    confidence,
  };
}