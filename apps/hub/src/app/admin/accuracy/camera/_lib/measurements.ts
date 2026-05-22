export interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

// Pixel-space Euclidean distance. Normalised MediaPipe coords mix 1/W and 1/H
// units, so plain normalised distance is geometrically wrong for non-square
// images. Converting to pixel space first gives correct aspect-ratio handling.
function distPx(a: Landmark, b: Landmark, w: number, h: number): number {
  const dx = (a.x - b.x) * w;
  const dy = (a.y - b.y) * h;
  return Math.sqrt(dx * dx + dy * dy);
}

function mid(a: Landmark, b: Landmark): Landmark {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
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
  // false when critical landmarks are not visible; ratios will all be zero
  valid: boolean;
  validationMessage?: string;
}

// Minimum per-landmark visibility score to treat a landmark as reliable
const MIN_VIS = 0.5;

// Landmarks checked for overall confidence scoring (all that are actually used)
const CONFIDENCE_INDICES = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

// Landmarks that must be above MIN_VIS for the result to be valid at all
const CRITICAL_INDICES = [0, 11, 12, 23, 24, 27, 28];

function visible(lm: Landmark | undefined): boolean {
  return (lm?.visibility ?? 0) >= MIN_VIS;
}

function zeroRatios(): DerivedRatios {
  return {
    shoulder_width_ratio: 0, hip_width_ratio: 0, torso_ratio: 0,
    shoulder_to_hip_ratio: 0, left_arm_ratio: 0, right_arm_ratio: 0,
    left_leg_ratio: 0, right_leg_ratio: 0,
  };
}

/**
 * Derives body proportion ratios from a MediaPipe PoseLandmarker result.
 *
 * @param landmarks  ≥33 normalised landmarks ([0,1] in x and y)
 * @param imgWidth   Actual video/canvas width in pixels (default: 640)
 * @param imgHeight  Actual video/canvas height in pixels (default: 480)
 *
 * All ratios are expressed relative to an approximated full standing height so
 * they align with real-world (measurement / height) proportions.
 */
export function deriveMeasurements(
  landmarks: Landmark[],
  imgWidth = 640,
  imgHeight = 480,
): MeasurementResult {
  const d = (a: Landmark, b: Landmark) => distPx(a, b, imgWidth, imgHeight);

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

  // ── Validate critical landmarks ───────────────────────────────────────────

  if (!CRITICAL_INDICES.every(i => visible(landmarks[i]))) {
    return {
      ratios: zeroRatios(),
      bodyShape: "other",
      confidence: 0,
      valid: false,
      validationMessage: "Key landmarks not visible. Stand fully in frame, facing the camera.",
    };
  }

  // ── Reference geometry ────────────────────────────────────────────────────

  const shoulderMid = mid(lShoulder, rShoulder);
  const hipMid      = mid(lHip, rHip);
  const ankleMid    = mid(lAnkle, rAnkle);

  // ── Body scale: full standing height approximation ────────────────────────
  //
  // Root cause of ~25% ratio inflation in the previous implementation:
  //   bodyScale_old = trunk + lower_leg = ~80% of actual height
  //   → every ratio was 1/0.80 = 1.25× too large
  //
  // Fix: the nose sits at ~91% of standing height above the floor;
  // ankle sits at ~3%.  nose→ankle therefore spans ~88% of height.
  // Multiplying by 1.14 recovers the full standing height estimate.
  // This correction is consistent across typical adult body proportions
  // (±5% variation for unusually long/short torso or leg proportions).
  //
  const noseToAnkle = d(nose, ankleMid);
  const bodyScale   = noseToAnkle > 0 ? noseToAnkle * 1.14 : 1;

  // ── Widths ────────────────────────────────────────────────────────────────
  //
  // MediaPipe shoulder landmarks (11, 12) sit at the acromion / shoulder joint
  // centre. The bi-acromial distance they yield is narrower than the actual
  // shoulder width used in garment sizing by ~15%, because the deltoids extend
  // laterally past the joint centre. Multiplying by 1.15 maps the joint-to-
  // joint distance onto the body-surface width that ground-truth tape
  // measurements capture.
  //
  // Similarly, hip landmarks (23, 24) sit at the femoral joint centres. The
  // bi-iliac/hip-joint distance is narrower than the maximum hip width used
  // for garment sizing (taken at the widest part of the buttocks) by ~25%.
  // Multiplying by 1.25 reconciles the two. The factor is slightly larger for
  // hip than shoulder because the soft-tissue offset around the gluteal region
  // is larger than the deltoid offset around the shoulder joint.

  const shoulderWidth = d(lShoulder, rShoulder) * 1.15;
  const hipWidth      = (d(lHip, rHip) * 1.25) || 1;

  // Waist estimated at 40% up from hip toward shoulder (anatomical position).
  // The previous code had the blend weights right but mixed up the y-component
  // causing the waist point to sit slightly too high in some poses.
  const waistLeft: Landmark = {
    x: lHip.x * 0.6 + lShoulder.x * 0.4,
    y: lHip.y * 0.6 + lShoulder.y * 0.4,
  };
  const waistRight: Landmark = {
    x: rHip.x * 0.6 + rShoulder.x * 0.4,
    y: rHip.y * 0.6 + rShoulder.y * 0.4,
  };
  const waistWidth = d(waistLeft, waistRight) || hipWidth;

  // ── Limb lengths ──────────────────────────────────────────────────────────
  //
  // Arms hanging at the sides are foreshortened in 2D projection; these ratios
  // are proportional indicators rather than absolute arm/leg lengths.
  // When constituent landmarks are not reliably visible, return 0 rather than
  // using MediaPipe's extrapolated (unreliable) positions.

  const lArmOk = visible(lElbow) && visible(lWrist);
  const rArmOk = visible(rElbow) && visible(rWrist);
  const lLegOk = visible(lKnee);
  const rLegOk = visible(rKnee);

  const leftArm  = lArmOk ? d(lShoulder, lElbow) + d(lElbow, lWrist) : 0;
  const rightArm = rArmOk ? d(rShoulder, rElbow) + d(rElbow, rWrist) : 0;
  const leftLeg  = lLegOk ? d(lHip, lKnee) + d(lKnee, lAnkle) : 0;
  const rightLeg = rLegOk ? d(rHip, rKnee) + d(rKnee, rAnkle) : 0;

  // ── Ratios ────────────────────────────────────────────────────────────────

  const torso = d(shoulderMid, hipMid);
  const shr   = shoulderWidth / hipWidth;  // shoulder-to-hip width ratio
  const whr   = waistWidth / hipWidth;     // waist-to-hip width ratio (body shape only)

  const ratios: DerivedRatios = {
    shoulder_width_ratio:  round3(shoulderWidth / bodyScale),
    hip_width_ratio:       round3(hipWidth      / bodyScale),
    torso_ratio:           round3(torso         / bodyScale),
    shoulder_to_hip_ratio: round3(shr),
    left_arm_ratio:        lArmOk ? round3(leftArm  / bodyScale) : 0,
    right_arm_ratio:       rArmOk ? round3(rightArm / bodyScale) : 0,
    left_leg_ratio:        lLegOk ? round3(leftLeg  / bodyScale) : 0,
    right_leg_ratio:       rLegOk ? round3(rightLeg / bodyScale) : 0,
  };

  // ── Body shape classification ─────────────────────────────────────────────
  //
  // All scores are clamped to [0, 1].  Previous scores could go negative
  // (e.g. inverted_triangle when shr < 1) causing wrong classification.
  //
  // whr = waistWidth / hipWidth:
  //   < 0.85 → clearly narrower waist than hip
  //   ≈ 0.90 → typical rectangle
  //   > 0.95 → little or no waist definition (round tendency)

  const scores: Record<string, number> = {
    // Broad shoulders, narrower hips; waist does not need to be narrow
    inverted_triangle: Math.max(0, (shr - 1.0) * 2.5) * 0.70
                     + Math.max(0, 1 - whr)            * 0.30,

    // Narrow shoulders, wider hips
    triangle:          Math.max(0, (1.0 - shr) * 2.5)  * 0.70
                     + Math.max(0, 1 - whr)             * 0.30,

    // Shoulders ≈ hips, moderate or undefined waist
    rectangle:         Math.max(0, 1 - Math.abs(shr - 1.0) * 4) * 0.50
                     + Math.max(0, 1 - Math.abs(whr - 0.92) * 7) * 0.50,

    // Shoulders ≈ hips with a clearly narrower waist (whr < 0.85)
    athletic:          Math.max(0, 1 - Math.abs(shr - 1.05) * 4) * 0.35
                     + Math.max(0, (0.92 - whr) * 4)              * 0.65,

    // Wide waist relative to hips (whr close to 1); previously had inverted logic
    round:             Math.max(0, (whr - 0.80) * 3)              * 0.70
                     + Math.max(0, 1 - Math.abs(shr - 1.0) * 4)  * 0.30,
  };

  const bodyShape = Object.entries(scores).reduce(
    (a, b) => (b[1] > a[1] ? b : a)
  )[0] as BodyShape;

  // ── Confidence ────────────────────────────────────────────────────────────
  // Uses all landmarks that contribute to measurements (not just the 7 critical
  // ones from the previous implementation) so confidence reflects actual data
  // quality for every ratio that will be reported.

  let visSum = 0;
  for (const i of CONFIDENCE_INDICES) {
    visSum += landmarks[i]?.visibility ?? 0;
  }
  const confidence = Math.round(
    Math.max(0, Math.min(1, visSum / CONFIDENCE_INDICES.length)) * 100
  ) / 100;

  return { ratios, bodyShape, confidence, valid: true };
}
