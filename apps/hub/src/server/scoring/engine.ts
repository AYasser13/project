/**
 * Scoring Engine — Z-Mall Hub
 *
 * Rewrites the fit/risk/match/final scoring pipeline.
 * Pure function. No async. No DOM. TypeScript strict-compatible.
 *
 * Public surface: computeScore() only.
 * All coefficients are named constants with explanatory comments.
 */

import type {
  ProductFeaturesType,
  ScoreResponseType,
  FitKeywordType,
} from "@zmall/shared";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// BAND SCALE
// ─────────────────────────────────────────────────────────────────────────────

/** Numeric band scale: 0 = XXS … 7 = XXXL */
const BAND_MIN = 0;
const BAND_MAX = 7;

// ─────────────────────────────────────────────────────────────────────────────
// BODY BAND DERIVATION CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

// Shoulder and hip width ratios are the dominant size signals because wider
// limbs correlate with larger circumference measurements. Torso and SHR add
// secondary shape context to break ties.
const BAND_W_SHOULDER = 0.40;
const BAND_W_HIP      = 0.40;
const BAND_W_TORSO    = 0.10;
const BAND_W_SHR      = 0.10;

// Empirical linearisation: a reference "M" body has shoulder_width_ratio ≈ 0.25
// (band 3). Every +0.025 in ratio → +1 band step.
const SHOULDER_RATIO_REF   = 0.15;   // ratio that maps to band 0 (XXS)
const SHOULDER_RATIO_SCALE = 0.025;  // Δratio per band

const HIP_RATIO_REF   = 0.15;
const HIP_RATIO_SCALE = 0.025;

// torso_ratio ≈ 0.35 at M; every +0.10 → +1 band (secondary signal).
const TORSO_RATIO_REF   = 0.25;
const TORSO_RATIO_SCALE = 0.10;

// shoulder_to_hip_ratio: 1.0 is neutral; scale covers a realistic 0.7–3.7 range.
const SHR_RATIO_REF   = 0.7;
const SHR_RATIO_SCALE = 0.43;

// ─────────────────────────────────────────────────────────────────────────────
// FIT SCORE CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** Starting score when body_band is inside the product's size range. */
const FIT_BASE_IN_RANGE = 85;

/**
 * Penalty per band-unit that body_band lies outside the product's range.
 * e.g. body=M(3), product=[XL,XXL]→[5,6], gap=2 → penalty=2×25=50.
 */
const FIT_GAP_PENALTY_PER_BAND = 25;

/** Penalty when measurement_confidence < 0.5: landmarks are unreliable. */
const FIT_LOW_CONFIDENCE_PENALTY = 15;

/** Penalty when no size chart is available: coverage cannot be verified. */
const FIT_NO_CHART_PENALTY = 10;

/** Penalty when fewer than 3 recognisable sizes exist: slim chance of match. */
const FIT_FEW_SIZES_PENALTY = 10;

/** Fallback fit score when no fingerprint is provided. */
const FIT_NO_FP_SCORE = 45;

/** Fallback fit score when the sizes array is empty or fully unrecognised. */
const FIT_NO_SIZES_SCORE = 40;

const FIT_NO_FP_CONFIDENCE    = 0;
const FIT_NO_SIZES_CONFIDENCE = 10;

// ─────────────────────────────────────────────────────────────────────────────
// RISK SCORE CONSTANTS  (per spec Section 4-D)
// ─────────────────────────────────────────────────────────────────────────────

const RISK_BASE             = 20;
const RISK_NO_FP            = 30;  // no body data → maximum uncertainty
const RISK_LOW_CONFIDENCE   = 15;  // measurement_confidence < 0.5
const RISK_NO_SIZES         = 20;  // cannot size the customer at all
const RISK_NO_SIZE_CHART    = 10;  // no reference to cross-check
const RISK_SINGLE_SIZE      = 8;   // only one size option → no alternative
const RISK_UNKNOWN_CATEGORY = 5;   // can't apply category-level affinity
const RISK_CAP              = 95;  // never promise absolute certainty

// ─────────────────────────────────────────────────────────────────────────────
// MATCH SCORE CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

/** Neutral affinity used when body_shape or category is unknown. */
const MATCH_NEUTRAL       = 50;

/** Small data-quality bonuses that increase confidence in the match. */
const MATCH_COLOR_BONUS    = 5;
const MATCH_FIT_KW_BONUS   = 5;
const MATCH_MATERIAL_BONUS = 5;

// ─────────────────────────────────────────────────────────────────────────────
// FINAL SCORE WEIGHTS  (must sum to 1.0)
// ─────────────────────────────────────────────────────────────────────────────

const FINAL_W_FIT   = 0.45;
const FINAL_W_RISK  = 0.25;  // applied to (100 − risk)
const FINAL_W_MATCH = 0.30;

// ─────────────────────────────────────────────────────────────────────────────
// FIT KEYWORD BAND SHIFTS  (applied in band-space, not index-space)
// ─────────────────────────────────────────────────────────────────────────────

/** runs_small / slim → recommend one band larger to compensate. */
const FIT_KW_SMALL_SHIFT = +1;

/** runs_large / oversized → recommend one band smaller to compensate. */
const FIT_KW_LARGE_SHIFT = -1;

// ─────────────────────────────────────────────────────────────────────────────
// LOOKUP TABLE: SIZE STRING → NUMERIC BAND
// Typed as Record<string, number> so brand-level overrides can be merged later.
// ─────────────────────────────────────────────────────────────────────────────

const SIZE_BAND_TABLE: Record<string, number> = {
  // ── Letter sizes ──────────────────────────────────────────────────────────
  xxs: 0,  "2xs": 0,  "3xs": 0,
  xs:  1,
  s:   2,
  m:   3,
  l:   4,
  xl:  5,
  xxl: 6,  "2xl": 6,
  xxxl: 7, "3xl": 7, "4xl": 7, "5xl": 7,

  // ── US women's numeric sizes ───────────────────────────────────────────────
  "0":  0,
  "2":  1,
  "4":  2,
  "6":  3,
  "8":  3,
  "10": 4,
  "12": 4,
  "14": 5,
  "16": 5,
  "18": 6,
  "20": 6,
  "22": 7,
  "24": 7,

  // ── EU / international sizes ───────────────────────────────────────────────
  "32": 0,
  "34": 1,
  "36": 2,
  "38": 3,
  "40": 4,
  "42": 5,
  "44": 6,
  "46": 7,
  "48": 7,

  // ── US men's waist sizes (pants) ──────────────────────────────────────────
  "26": 0,
  "27": 1,
  "28": 1,
  "29": 2,
  "30": 2,
  "31": 3,
  "33": 3,
  "35": 4,
  "37": 5,
  "39": 5,
  "41": 6,
  "43": 7,
  "45": 7,
};

// ─────────────────────────────────────────────────────────────────────────────
// LOOKUP TABLE: BODY SHAPE × CATEGORY → BASE AFFINITY (0–100)
// Unknown rows/columns fall back to MATCH_NEUTRAL.
// ─────────────────────────────────────────────────────────────────────────────

const AFFINITY_TABLE: Record<string, Record<string, number>> = {
  athletic: {
    tops:        80,
    outerwear:   75,
    bottoms:     80,
    dresses:     70,
    footwear:    70,
    activewear:  95,
    accessories: 65,
    underwear:   75,
  },
  rectangle: {
    tops:        75,
    outerwear:   80,
    bottoms:     75,
    dresses:     70,
    footwear:    70,
    activewear:  75,
    accessories: 70,
    underwear:   70,
  },
  triangle: {
    tops:        85,  // A-line / flowy tops complement wider hips
    outerwear:   75,
    bottoms:     60,  // fitted bottoms harder to size for pear shape
    dresses:     80,
    footwear:    70,
    activewear:  70,
    accessories: 70,
    underwear:   65,
  },
  inverted_triangle: {
    tops:        70,
    outerwear:   75,
    bottoms:     85,  // fuller-cut bottoms balance narrow hips
    dresses:     70,
    footwear:    70,
    activewear:  80,
    accessories: 70,
    underwear:   75,
  },
  round: {
    tops:        70,
    outerwear:   70,
    bottoms:     65,
    dresses:     75,  // empire/wrap dresses suit round shapes
    footwear:    70,
    activewear:  65,
    accessories: 75,
    underwear:   70,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

/** Round and clamp to integer [0, 100]. */
function clamp(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/** Clamp without rounding to a raw [lo, hi] range. */
function clampRaw(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ─────────────────────────────────────────────────────────────────────────────
// BODY BAND DERIVATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Map pose-landmark ratios to a continuous body_band on [0.0, 7.0].
 * Each ratio is independently linearised then combined with fixed weights.
 * Shoulder and hip ratios dominate because they better proxy circumference.
 */
function deriveBodyBand(pm: UserFingerprint["pose_measurements"]): number {
  const shoulderBand = (pm.shoulder_width_ratio - SHOULDER_RATIO_REF) / SHOULDER_RATIO_SCALE;
  const hipBand      = (pm.hip_width_ratio      - HIP_RATIO_REF)      / HIP_RATIO_SCALE;
  const torsoBand    = (pm.torso_ratio           - TORSO_RATIO_REF)    / TORSO_RATIO_SCALE;
  const shrBand      = (pm.shoulder_to_hip_ratio - SHR_RATIO_REF)      / SHR_RATIO_SCALE;

  const raw =
    BAND_W_SHOULDER * shoulderBand +
    BAND_W_HIP      * hipBand      +
    BAND_W_TORSO    * torsoBand    +
    BAND_W_SHR      * shrBand;

  return clampRaw(raw, BAND_MIN, BAND_MAX);
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT SIZE BAND MAPPING
// ─────────────────────────────────────────────────────────────────────────────

/** Convert a normalised size string to its numeric band. Undefined = unrecognised. */
function sizeToBand(size: string): number | undefined {
  return SIZE_BAND_TABLE[size.toLowerCase()];
}

interface SizeRange {
  minBand: number;
  maxBand: number;
  /** All recognisable sizes sorted by band ascending. */
  entries: Array<{ size: string; band: number }>;
}

/**
 * Build a SizeRange from the product's normalised_sizes.
 * Unrecognised strings are silently skipped.
 * Returns null when no recognisable size remains.
 */
function buildSizeRange(sizes: string[]): SizeRange | null {
  const entries: Array<{ size: string; band: number }> = [];

  for (const s of sizes) {
    const band = sizeToBand(s);
    if (band !== undefined) {
      entries.push({ size: s, band });
    }
  }

  if (entries.length === 0) return null;

  entries.sort((a, b) => a.band - b.band);

  return {
    minBand: entries[0]!.band,
    maxBand: entries[entries.length - 1]!.band,
    entries,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// RECOMMENDED SIZE SELECTION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Pick the size string whose band is closest to the adjusted body_band.
 * Fit-keyword shift operates in band-space, not array-index-space,
 * so the result is stable across different product size arrays.
 */
function pickRecommendedSize(
  range: SizeRange,
  bodyBand: number,
  fitKeywords: FitKeywordType[],
): string {
  let adjustedBand = bodyBand;

  const isSmall = fitKeywords.includes("runs_small") || fitKeywords.includes("slim");
  const isLarge = fitKeywords.includes("runs_large") || fitKeywords.includes("oversized");

  if (isSmall && !isLarge) adjustedBand += FIT_KW_SMALL_SHIFT;
  if (isLarge && !isSmall) adjustedBand += FIT_KW_LARGE_SHIFT;

  let best = range.entries[0]!;
  let bestDist = Math.abs(best.band - adjustedBand);

  for (const entry of range.entries) {
    const dist = Math.abs(entry.band - adjustedBand);
    if (dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }

  return best.size;
}

// ─────────────────────────────────────────────────────────────────────────────
// FIT SCORE
// ─────────────────────────────────────────────────────────────────────────────

interface FitResult {
  score: number;
  recommended: string | null;
  confidence: number;
  bodyBand: number | null;
  sizeRange: SizeRange | null;
}

function computeFitScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): FitResult {
  if (fp === null) {
    return {
      score:       FIT_NO_FP_SCORE,
      recommended: null,
      confidence:  FIT_NO_FP_CONFIDENCE,
      bodyBand:    null,
      sizeRange:   null,
    };
  }

  const range = buildSizeRange(features.normalized_sizes);

  if (range === null) {
    return {
      score:       FIT_NO_SIZES_SCORE,
      recommended: null,
      confidence:  FIT_NO_SIZES_CONFIDENCE,
      bodyBand:    null,
      sizeRange:   null,
    };
  }

  const bodyBand   = deriveBodyBand(fp.pose_measurements);
  const confidence = clamp(fp.measurement_confidence * 100);

  // Base: assume body_band lands inside product range (optimistic start).
  let score = FIT_BASE_IN_RANGE;

  if (bodyBand < range.minBand) {
    // Body is smaller than the smallest available size.
    const gap = range.minBand - bodyBand;
    score -= gap * FIT_GAP_PENALTY_PER_BAND;
  } else if (bodyBand > range.maxBand) {
    // Body is larger than the largest available size.
    const gap = bodyBand - range.maxBand;
    score -= gap * FIT_GAP_PENALTY_PER_BAND;
  }
  // If bodyBand ∈ [minBand, maxBand] → no gap penalty.

  // Unreliable landmarks degrade the body_band estimate itself.
  if (fp.measurement_confidence < 0.5) score -= FIT_LOW_CONFIDENCE_PENALTY;

  // Without a size chart we cannot verify size coverage.
  if (!features.has_size_chart) score -= FIT_NO_CHART_PENALTY;

  // Very few sizes → low probability of a good match even within range.
  if (range.entries.length < 3) score -= FIT_FEW_SIZES_PENALTY;

  const recommended = pickRecommendedSize(range, bodyBand, features.fit_keywords);

  return {
    score:       clamp(score),
    recommended,
    confidence,
    bodyBand,
    sizeRange:   range,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// RISK SCORE
// ─────────────────────────────────────────────────────────────────────────────

function computeRiskScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): number {
  let risk = RISK_BASE;

  if (fp === null) {
    risk += RISK_NO_FP;              // No body data → maximum uncertainty.
  } else if (fp.measurement_confidence < 0.5) {
    risk += RISK_LOW_CONFIDENCE;     // Landmarks are unreliable.
  }

  if (features.normalized_sizes.length === 0) risk += RISK_NO_SIZES;
  if (!features.has_size_chart)               risk += RISK_NO_SIZE_CHART;
  if (features.normalized_sizes.length === 1) risk += RISK_SINGLE_SIZE;
  if (features.normalized_category === null)  risk += RISK_UNKNOWN_CATEGORY;

  // Cap before clamping so the constant is meaningful on its own.
  return clamp(Math.min(risk, RISK_CAP));
}

// ─────────────────────────────────────────────────────────────────────────────
// MATCH SCORE
// ─────────────────────────────────────────────────────────────────────────────

function computeMatchScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): number {
  // Look up the body_shape × category affinity cell; default to neutral.
  const shapeRow: Record<string, number> | undefined =
    fp !== null ? AFFINITY_TABLE[fp.body_shape_class] : undefined;

  const baseAffinity: number =
    shapeRow !== undefined && features.normalized_category !== null
      ? (shapeRow[features.normalized_category] ?? MATCH_NEUTRAL)
      : MATCH_NEUTRAL;

  let score = baseAffinity;

  // Data-quality bonuses: each additional signal increases match reliability.
  if (features.normalized_colors.length > 0)           score += MATCH_COLOR_BONUS;
  if (features.fit_keywords.length > 0)                score += MATCH_FIT_KW_BONUS;
  if (!features.material_tags.includes("unknown"))     score += MATCH_MATERIAL_BONUS;

  return clamp(score);
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPLANATION GENERATION
// ─────────────────────────────────────────────────────────────────────────────

const BAND_LABEL: Record<number, string> = {
  0: "XXS", 1: "XS", 2: "S", 3: "M", 4: "L", 5: "XL", 6: "XXL", 7: "XXXL",
};

function labelForBand(band: number): string {
  const key = Math.round(clampRaw(band, BAND_MIN, BAND_MAX));
  return BAND_LABEL[key] ?? "M";
}

function buildExplanations(
  fit: FitResult,
  riskScore: number,
  matchScore: number,
  finalScore: number,
  features: ProductFeaturesType,
): string[] {
  const bullets: string[] = [];

  // Bullet 1 — body profile vs product range
  if (fit.bodyBand !== null && fit.sizeRange !== null) {
    const bodyLabel = labelForBand(fit.bodyBand);
    const minLabel  = labelForBand(fit.sizeRange.minBand);
    const maxLabel  = labelForBand(fit.sizeRange.maxBand);
    const inRange   =
      fit.bodyBand >= fit.sizeRange.minBand &&
      fit.bodyBand <= fit.sizeRange.maxBand;

    bullets.push(
      inRange
        ? `Your body profile maps to size ${bodyLabel}. This product covers ${minLabel}–${maxLabel}, so your size is within range.`
        : `Your body profile maps to size ${bodyLabel}, but this product only covers ${minLabel}–${maxLabel} — fit may be compromised.`,
    );
  } else {
    bullets.push(
      "No body measurements are available; the fit score is an estimate only.",
    );
  }

  // Bullet 2 — recommended size
  if (fit.recommended !== null) {
    bullets.push(
      `Recommended size: ${fit.recommended.toUpperCase()} (measurement confidence: ${fit.confidence}%).`,
    );
  } else {
    bullets.push(
      "No size recommendation is possible — the product has no recognised size values.",
    );
  }

  // Bullet 3 — risk summary
  if (riskScore >= 60) {
    const reasons: string[] = [];
    if (fit.bodyBand === null)                          reasons.push("no body data");
    if (features.normalized_sizes.length === 0)        reasons.push("no sizes listed");
    if (!features.has_size_chart)                      reasons.push("no size chart");
    if (features.normalized_sizes.length === 1)        reasons.push("only one size option");

    bullets.push(
      `Return risk is elevated (${riskScore}/100)${reasons.length > 0 ? ": " + reasons.join(", ") : ""}.`,
    );
  } else {
    bullets.push(`Return risk is low-to-moderate (${riskScore}/100).`);
  }

  // Bullet 4 — match score with category context
  const categoryLabel = features.normalized_category ?? "unknown category";
  bullets.push(
    `Product–body affinity score is ${matchScore}/100 for category "${categoryLabel}".`,
  );

  // Bullet 5 — size chart note (only when relevant and space remains)
  if (!features.has_size_chart && bullets.length < 6) {
    bullets.push(
      "No size chart is provided; size coverage could not be cross-referenced.",
    );
  }

  // Bullet 6 — final score summary (fill to at least 3, cap at 6)
  if (bullets.length < 6) {
    bullets.push(
      `Overall score: ${finalScore}/100, weighted across fit (45%), risk (25%), and match (30%).`,
    );
  }

  // Guard: return exactly 3–6 bullets.
  return bullets.slice(0, 6);
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

export function computeScore(
  features: ProductFeaturesType,
  fp: UserFingerprint | null,
): Omit<ScoreResponseType, "response_time_ms"> {
  const fitResult  = computeFitScore(features, fp);
  const riskScore  = computeRiskScore(features, fp);
  const matchScore = computeMatchScore(features, fp);

  const finalScore = clamp(
    FINAL_W_FIT   * fitResult.score +
    FINAL_W_RISK  * (100 - riskScore) +
    FINAL_W_MATCH * matchScore,
  );

  const explanations = buildExplanations(
    fitResult,
    riskScore,
    matchScore,
    finalScore,
    features,
  );

  return {
    fit_score:        fitResult.score,
    risk_score:       riskScore,
    match_score:      matchScore,
    final_score:      finalScore,
    recommended_size: fitResult.recommended,
    size_confidence:  fitResult.confidence,
    explanations,
  };
}