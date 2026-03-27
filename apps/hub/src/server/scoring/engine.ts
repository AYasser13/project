/**
 * S5 — Deterministic Scoring Engine
 *
 * No ML. No DOM. Pure function.
 * Consumes ProductFeatures + optional user fingerprint → ScoreResponse.
 */

import type {
  ProductFeaturesType,
  ScoreResponseType,
  FitKeywordType,
} from "@zmall/shared";

// --- Fingerprint shape from Prisma BodyProfile ---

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

// --- Size recommendation helpers ---

const LETTER_SIZES = ["xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl"] as const;

function pickSizeByBody(
  sizes: string[],
  fingerprint: UserFingerprint,
): string | null {
  if (sizes.length === 0) return null;

  const shr = fingerprint.pose_measurements.shoulder_to_hip_ratio;
  const torso = fingerprint.pose_measurements.torso_ratio;

  const letterSizes = sizes.filter((s) =>
    LETTER_SIZES.includes(s as (typeof LETTER_SIZES)[number]),
  );

  if (letterSizes.length === 0) {
    return sizes[Math.floor(sizes.length / 2)] ?? null;
  }

  let targetIdx: number;
  if (shr > 1.15 || torso > 0.38) {
    targetIdx = Math.ceil(letterSizes.length * 0.65);
  } else if (shr < 0.9) {
    targetIdx = Math.floor(letterSizes.length * 0.35);
  } else {
    targetIdx = Math.floor(letterSizes.length / 2);
  }

  return letterSizes[Math.min(targetIdx, letterSizes.length - 1)] ?? null;
}

function adjustSizeForFit(
  size: string | null,
  sizes: string[],
  fitKw: FitKeywordType[],
): string | null {
  if (!size || sizes.length <= 1) return size;
  const idx = sizes.indexOf(size);
  if (idx === -1) return size;

  let shift = 0;
  if (fitKw.includes("runs_small")) shift = 1;
  if (fitKw.includes("runs_large")) shift = -1;
  if (fitKw.includes("oversized")) shift = -1;
  if (fitKw.includes("slim")) shift = 1;

  const newIdx = Math.max(0, Math.min(sizes.length - 1, idx + shift));
  return sizes[newIdx] ?? size;
}

// --- Fit Score ---

function computeFitScore(
  features: ProductFeaturesType,
  fingerprint: UserFingerprint | null,
): { score: number; recommended: string | null; confidence: number } {
  if (!fingerprint) {
    return { score: 50, recommended: null, confidence: 0 };
  }

  const sizes = features.normalized_sizes;
  if (sizes.length === 0) {
    return { score: 45, recommended: null, confidence: 10 };
  }

  let base = 70;
  let conf = 40;

  if (features.has_size_chart) {
    base += 10;
    conf += 25;
  }

  if (features.material_tags.includes("stretch") || features.material_tags.includes("elastane")) {
    base += 5;
    conf += 5;
  }

  const measConf = fingerprint.measurement_confidence;
  base += Math.round(measConf * 10);
  conf += Math.round(measConf * 20);

  let rec = pickSizeByBody(sizes, fingerprint);
  rec = adjustSizeForFit(rec, sizes, features.fit_keywords);

  return {
    score: clamp(base),
    recommended: rec,
    confidence: clamp(conf),
  };
}

// --- Risk Score ---

function computeRiskScore(
  features: ProductFeaturesType,
  fingerprint: UserFingerprint | null,
): number {
  let risk = 20;

  if (!fingerprint) risk += 25;
  else if (fingerprint.measurement_confidence < 0.4) risk += 15;
  else if (fingerprint.measurement_confidence < 0.7) risk += 5;

  if (!features.has_size_chart) risk += 15;
  if (features.normalized_sizes.length === 0) risk += 15;
  if (features.normalized_sizes.length === 1) risk += 5;
  if (!features.normalized_category) risk += 5;
  if (features.material_tags.includes("unknown")) risk += 5;

  return clamp(risk);
}

// --- Match Score ---

const STYLE_CATEGORIES = new Set([
  "tops", "outerwear", "bottoms", "dresses", "activewear",
]);

function computeMatchScore(
  features: ProductFeaturesType,
  fingerprint: UserFingerprint | null,
): number {
  let score = 50;

  if (features.normalized_category && STYLE_CATEGORIES.has(features.normalized_category)) {
    score += 15;
  }

  if (features.normalized_colors.length > 0) score += 10;
  if (features.fit_keywords.length > 0) score += 5;

  if (features.material_tags.length > 0 && !features.material_tags.includes("unknown")) {
    score += 10;
  }

  if (fingerprint) {
    score += 5;
    const shape = fingerprint.body_shape_class;
    if (shape === "athletic" && features.fit_keywords.includes("slim")) score += 5;
    if (shape === "round" && features.fit_keywords.includes("relaxed")) score += 5;
    if (shape === "rectangle" && features.fit_keywords.includes("regular")) score += 5;
  }

  return clamp(score);
}

// --- Explanations ---

function buildExplanations(
  features: ProductFeaturesType,
  fingerprint: UserFingerprint | null,
  fitScore: number,
  riskScore: number,
  recommended: string | null,
): string[] {
  const out: string[] = [];

  if (recommended) {
    out.push(`Size ${recommended.toUpperCase()} recommended for your measurements.`);
  } else if (!fingerprint) {
    out.push("Complete your Size Fingerprint for personalised size recommendations.");
  } else {
    out.push("Not enough size data to recommend a specific size.");
  }

  if (fingerprint) {
    const shape = fingerprint.body_shape_class.replace("_", " ");
    out.push(`Good fit analysis for ${shape} body type.`);
  }

  if (features.has_size_chart) {
    out.push("Size chart available — lower risk.");
  } else {
    out.push("No size chart found — risk is higher.");
  }

  if (riskScore >= 60) {
    out.push("High uncertainty — consider checking store reviews before buying.");
  } else if (riskScore <= 30) {
    out.push("Low risk — data quality is good.");
  }

  if (features.material_tags.includes("stretch") || features.material_tags.includes("elastane")) {
    out.push("Stretch material provides more forgiving fit.");
  }

  if (features.normalized_colors.length > 0 && fitScore >= 70) {
    out.push("Color and style data available for matching.");
  }

  return out.slice(0, 6);
}

// --- Main ---

export function computeScore(
  features: ProductFeaturesType,
  fingerprint: UserFingerprint | null,
): Omit<ScoreResponseType, "response_time_ms"> {
  const { score: fitScore, recommended, confidence } = computeFitScore(features, fingerprint);
  const riskScore = computeRiskScore(features, fingerprint);
  const matchScore = computeMatchScore(features, fingerprint);

  // final = 0.45*fit + 0.25*(100-risk) + 0.30*match
  const finalScore = clamp(
    Math.round(0.45 * fitScore + 0.25 * (100 - riskScore) + 0.30 * matchScore),
  );

  const explanations = buildExplanations(
    features,
    fingerprint,
    fitScore,
    riskScore,
    recommended,
  );

  return {
    fit_score: fitScore,
    risk_score: riskScore,
    match_score: matchScore,
    final_score: finalScore,
    recommended_size: recommended,
    size_confidence: confidence,
    explanations,
  };
}

function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}
