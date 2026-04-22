/**
 * S5 — Final Deterministic Scoring Engine (Improved)
 * More accurate, less bias, ratio-aware
 */

import type {
  ProductFeaturesType,
  ScoreResponseType,
  FitKeywordType,
} from "@zmall/shared";

// ---------------- TYPES ----------------

export interface UserFingerprint {
  body_shape_class: string;
  measurement_confidence: number;
  pose_measurements: {
    shoulder_width_ratio: number;
    hip_width_ratio: number;
    torso_ratio: number;
    shoulder_to_hip_ratio: number;
  };
}

// ---------------- HELPERS ----------------

const LETTER_SIZES = ["xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl"] as const;

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

// ---------------- SIZE PICK ----------------

function pickSizeByBody(
  sizes: string[],
  fp: UserFingerprint,
): string | null {
  if (!sizes || sizes.length === 0) return null;

  const pm = fp?.pose_measurements;
  if (!pm) return sizes[Math.floor(sizes.length / 2)] ?? null;

  const shr = pm.shoulder_to_hip_ratio ?? 1;
  const torso = pm.torso_ratio ?? 0.3;

  // filter letter sizes safely (no unsafe casting)
 const letterSizes = sizes.filter((s) =>
  (LETTER_SIZES as readonly string[]).includes(s)
);

  if (letterSizes.length === 0) {
    return sizes[Math.floor(sizes.length / 2)] ?? null;
  }

  // compute controlled bias
  let bias = 0;

  bias += (shr - 1) * 0.6;
  bias += (torso - 0.35) * 1.0;

  // clamp bias to avoid extreme jumps
  bias = Math.max(-0.5, Math.min(0.5, bias));

  const center = (letterSizes.length - 1) / 2;

  const targetIdx = Math.floor(
    center + bias * (letterSizes.length - 1)
  );

  const clampedIdx = Math.max(
    0,
    Math.min(letterSizes.length - 1, targetIdx)
  );

  return letterSizes[clampedIdx] ?? null;
}

// ---------------- SIZE ADJUST ----------------

function adjustSizeForFit(
  size: string | null,
  sizes: string[],
  fitKw: FitKeywordType[],
): string | null {

  if (!size || sizes.length === 0) return size;
  if (sizes.length === 1) return size;

  const idx = sizes.indexOf(size);
  if (idx === -1) return size;

  let shift = 0;

  const isSmallFit =
    fitKw.includes("runs_small") || fitKw.includes("slim");

  const isLargeFit =
    fitKw.includes("runs_large") || fitKw.includes("oversized");

  if (isSmallFit && !isLargeFit) shift += 1;
  if (isLargeFit && !isSmallFit) shift -= 1;

  const newIdx = Math.max(0, Math.min(sizes.length - 1, idx + shift));

  return sizes[newIdx] ?? size;
}

// ---------------- BODY SCORE ----------------

function computeBodyScore(fp: UserFingerprint): number {
  const r = fp.pose_measurements;

  const shrScore = 1 - Math.abs(r.shoulder_to_hip_ratio - 1);
  const torsoScore = 1 - Math.abs(r.torso_ratio - 0.36);
  const balanceScore = 1 - Math.abs(r.shoulder_width_ratio - r.hip_width_ratio);

  return Math.max(0, Math.min(1,
    shrScore * 0.4 +
    torsoScore * 0.3 +
    balanceScore * 0.3
  ));
}

// ---------------- FIT SCORE ----------------

function computeFitScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): { score: number; recommended: string | null; confidence: number } {

  if (!fp) {
    return { score: 45, recommended: null, confidence: 0 };
  }

  const sizes = features.normalized_sizes;
  if (sizes.length === 0) {
    return { score: 40, recommended: null, confidence: 10 };
  }

  const pm = fp.pose_measurements;

  // ---------------- BODY SIGNAL ----------------
  const shr = pm.shoulder_to_hip_ratio ?? 1;
  const torso = pm.torso_ratio ?? 0.35;

  const bodyScore = computeBodyScore(fp); // 0 → 1

  // ---------------- PRODUCT SIGNAL ----------------
  let productScore = 0;

  if (features.has_size_chart) productScore += 0.15;

  if (
    features.material_tags.includes("stretch") ||
    features.material_tags.includes("elastane")
  ) {
    productScore += 0.10;
  }

  if (features.normalized_sizes.length >= 4) productScore += 0.10;

  // ---------------- SIZE PREDICTION ----------------
  let rec = pickSizeByBody(sizes, fp);
  rec = adjustSizeForFit(rec, sizes, features.fit_keywords);

  // ---------------- UNCERTAINTY ----------------
  const confidence = clamp(
    fp.measurement_confidence * 100
  );

  const sizeQuality =
    features.has_size_chart ? 0.8 : 0.5;

  // ---------------- FINAL FIT SCORE (NON-LINEAR) ----------------

  const fitRaw =
    bodyScore * 0.55 +
    productScore * 0.25 +
    sizeQuality * 0.10 +
    (confidence / 100) * 0.10;

  // non-linear amplification (important)
  const fitScore = clamp(
    Math.pow(fitRaw, 1.6) * 100
  );

  return {
    score: fitScore,
    recommended: rec,
    confidence,
  };
}

// ---------------- RISK ----------------

function computeRiskScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): number {

  let risk = 20;

  if (!fp) risk += 25;
  else if (fp.measurement_confidence < 0.4) risk += 15;
  else if (fp.measurement_confidence < 0.7) risk += 5;

  if (!features.has_size_chart) risk += 15;
  if (features.normalized_sizes.length === 0) risk += 15;
  if (features.normalized_sizes.length === 1) risk += 5;
  if (!features.normalized_category) risk += 5;
  if (features.material_tags.includes("unknown")) risk += 5;

  return clamp(risk);
}

// ---------------- MATCH ----------------

function computeMatchScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): number {

  let score = 50;

  if (features.normalized_category) score += 15;
  if (features.normalized_colors.length > 0) score += 10;
  if (features.fit_keywords.length > 0) score += 5;

  if (!features.material_tags.includes("unknown")) {
    score += 10;
  }

  if (fp) {
    score += 5;

    const shapeWeight: Record<string, number> = {
      athletic: 0.8,
      rectangle: 0.7,
      triangle: 0.65,
      inverted_triangle: 0.75,
      round: 0.6,
    };

    const w = shapeWeight[fp.body_shape_class] ?? 0.5;
    score += Math.round(w * 10);
  }

  return clamp(score);
}

// ---------------- MAIN ----------------

export function computeScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): Omit<ScoreResponseType, "response_time_ms"> {

  const { score: fitScore, recommended, confidence } =
    computeFitScore(features, fp);

  const riskScore = computeRiskScore(features, fp);
  const matchScore = computeMatchScore(features, fp);

  const finalScore = clamp(
    Math.round(
      0.45 * fitScore +
      0.25 * (100 - riskScore) +
      0.30 * matchScore
    )
  );

  return {
    fit_score: fitScore,
    risk_score: riskScore,
    match_score: matchScore,
    final_score: finalScore,
    recommended_size: recommended,
    size_confidence: confidence,
    explanations: [],
  };
}