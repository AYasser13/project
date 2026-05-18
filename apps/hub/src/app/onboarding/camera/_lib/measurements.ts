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

/** Clamp a value to [0, 1]. */
function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return n < 0 ? 0 : n > 1 ? 1 : n;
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
  const nose      = landmarks[0]!;
  const lShoulder = landmarks[11]!;
  const rShoulder = landmarks[12]!;
  const lElbow    = landmarks[13]!;
  const rElbow    = landmarks[14]!;
  const lWrist    = landmarks[15]!;
  const rWrist    = landmarks[16]!;
  const lHip      = landmarks[23]!;
  const rHip      = landmarks[24]!;
  const lKnee     = landmarks[25]!;
  const rKnee     = landmarks[26]!;
  const lAnkle    = landmarks[27]!;
  const rAnkle    = landmarks[28]!;

  const shoulderMid = mid(lShoulder, rShoulder);
  const hipMid      = mid(lHip, rHip);
  const ankleMid    = mid(lAnkle, rAnkle);

  // =========================
  // BODY SCALE
  // =========================

  const upperBody = dist(shoulderMid, hipMid);
  const lowerBody = dist(hipMid, ankleMid);
  const bodyScale = upperBody + lowerBody || 1;

  // =========================
  // WIDTHS
  // =========================

  const shoulderWidth = dist(lShoulder, rShoulder);
  const hipWidth      = dist(lHip, rHip) || 1;

  // FIX (Bug 1): the original 0.6/0.4 blend placed the waist only 40% of the
  // way from hip toward shoulder — anatomically too low (upper abdomen).
  // The natural waist sits ~60% of the way from hip to shoulder. Inverting
  // the weights gives a far more representative waist landmark.
  const waistLeft: Landmark = {
    x: lHip.x * 0.40 + lShoulder.x * 0.60,
    y: lHip.y * 0.40 + lShoulder.y * 0.60,
  };
  const waistRight: Landmark = {
    x: rHip.x * 0.40 + rShoulder.x * 0.60,
    y: rHip.y * 0.40 + rShoulder.y * 0.60,
  };

  const waistWidth = dist(waistLeft, waistRight) || hipWidth;

  // =========================
  // LIMBS
  // =========================

  const leftArm  = dist(lShoulder, lElbow) + dist(lElbow, lWrist);
  const rightArm = dist(rShoulder, rElbow) + dist(rElbow, rWrist);
  const leftLeg  = dist(lHip, lKnee)      + dist(lKnee,  lAnkle);
  const rightLeg = dist(rHip, rKnee)      + dist(rKnee,  rAnkle);

  // =========================
  // RATIOS
  // =========================
  //
  // shr = shoulder-to-hip ratio.  >1 → shoulders wider than hips.
  // whr = waist-to-hip ratio.     >1 → waist wider than hips (apple shape).

  const shr = shoulderWidth / hipWidth;
  const whr = waistWidth    / hipWidth;

  const ratios: DerivedRatios = {
    shoulder_width_ratio: round3(shoulderWidth / bodyScale),
    hip_width_ratio:      round3(hipWidth      / bodyScale),
    torso_ratio:          round3(upperBody     / bodyScale),
    shoulder_to_hip_ratio: round3(shr),
    left_arm_ratio:       round3(leftArm  / bodyScale),
    right_arm_ratio:      round3(rightArm / bodyScale),
    left_leg_ratio:       round3(leftLeg  / bodyScale),
    right_leg_ratio:      round3(rightLeg / bodyScale),
  };

  // =========================
  // BODY SHAPE SCORING
  // =========================
  //
  // Every term is clamped to [0, 1] so the final reduce() always compares
  // non-negative scores. The penalty multipliers (×3, ×4, ×6) tighten the
  // acceptance window of each shape so adjacent classes don't overlap.
  //
  // Reference signatures (2D front-facing pose):
  //   inverted_triangle : shr > 1.10, whr < 0.88   (V-shape)
  //   triangle (pear)   : shr < 0.90, whr < 0.90
  //   rectangle         : shr ≈ 1.00, whr ≈ 0.95   (all widths similar)
  //   athletic          : shr ≈ 1.00, whr < 0.80   (defined waist)
  //   round (apple)     : whr > 0.95, shr ≈ 1.00   (waist widest)

  const scores = {
    // FIX (Bugs 2 & 3): original (shr - 1)*0.6 went negative whenever
    // shoulders weren't visibly wider than hips (i.e. almost always).
    // New: ramp clamped to [0,1]; 4× makes even shr = 1.08 register clearly.
    inverted_triangle:
      clamp01((shr - 1.0) * 4.0) * 0.70 +
      clamp01((1.0 - whr) * 2.0) * 0.30,

    // Mirror of inverted_triangle: hip-dominant silhouette.
    triangle:
      clamp01((1.0 - shr) * 4.0) * 0.70 +
      clamp01((1.0 - whr) * 2.0) * 0.30,

    // FIX (Bug 5): original targeted whr = 0.9 (athletic territory) with
    // an almost-flat penalty. New: target whr ≈ 0.95 with a ×4 penalty,
    // and require shr ≈ 1.0 with a ×3 penalty. Both terms are clamped.
    rectangle:
      Math.max(0, 1.0 - Math.abs(shr - 1.00) * 3.0) * 0.50 +
      Math.max(0, 1.0 - Math.abs(whr - 0.95) * 4.0) * 0.50,

    // FIX (Bug 4): original rewarded whr ≈ 1.0, which is actually rectangle.
    // Athletic/hourglass demands a clearly narrower waist (whr < 0.85) AND
    // shoulders very close to hip width. The ×6 multiplier on the shr term
    // prevents pear shapes (shr < 0.9) from accidentally winning here.
    athletic:
      Math.max(0, 1.0 - Math.abs(shr - 1.00) * 6.0) * 0.40 +
      clamp01((1.0 - whr) * 3.5) * 0.60,

    // FIX (Bug 2): original was (1 - whr)*0.7 — completely inverted.
    // Round/apple has the waist as the WIDEST point: whr near or above 1.0.
    // Score ramps from whr = 0.90 (zero) to whr ≥ 1.10 (max).
    round:
      clamp01((whr - 0.90) * 5.0) * 0.70 +
      Math.max(0, 1.0 - Math.abs(shr - 1.00) * 3.0) * 0.30,
  };

  const bodyShape = (
    Object.entries(scores).reduce((a, b) => (b[1] > a[1] ? b : a))[0]
  ) as BodyShape;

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

  return { ratios, bodyShape, confidence };
}
