/**
 * accuracy.ts
 * Path: apps/hub/src/app/admin/accuracy/_lib/accuracy.ts
 *
 * Pure, deterministic accuracy-analysis logic for the Z-Mall body-ratio
 * Accuracy Analyzer. No side-effects, no dependencies outside the repo.
 */

// Re-export the canonical type so the page imports from one place.
import type { DerivedRatios } from "~/app/onboarding/camera/_lib/measurements";

export type { DerivedRatios };
// ---------------------------------------------------------------------------
// Metadata for each ratio key
// ---------------------------------------------------------------------------

export interface RatioMeta {
  label: string;
  description: string;
  /** Default importance multiplier (higher = this ratio matters more). */
  defaultWeight: number;
  /**
   * Default tolerance expressed as an *absolute* ratio difference.
   * At this error the accuracy score hits 0 %.
   */
  defaultTolerance: number;
}

export const RATIO_META: Record<keyof DerivedRatios, RatioMeta> = {
  shoulder_width_ratio: {
    label: "Shoulder Width",
    description: "Shoulder width relative to combined body scale",
    defaultWeight: 1.5,
    defaultTolerance: 0.04,
  },
  hip_width_ratio: {
    label: "Hip Width",
    description: "Hip width relative to combined body scale",
    defaultWeight: 1.5,
    defaultTolerance: 0.04,
  },
  torso_ratio: {
    label: "Torso Length",
    description: "Upper-body length (shoulder → hip) relative to body scale",
    defaultWeight: 1.0,
    defaultTolerance: 0.05,
  },
  shoulder_to_hip_ratio: {
    label: "Shoulder-to-Hip",
    description: "Direct shoulder ÷ hip width — primary body-shape driver",
    defaultWeight: 2.0,
    defaultTolerance: 0.06,
  },
  left_arm_ratio: {
    label: "Left Arm",
    description: "Left arm length relative to body scale",
    defaultWeight: 0.8,
    defaultTolerance: 0.05,
  },
  right_arm_ratio: {
    label: "Right Arm",
    description: "Right arm length relative to body scale",
    defaultWeight: 0.8,
    defaultTolerance: 0.05,
  },
  left_leg_ratio: {
    label: "Left Leg",
    description: "Left leg length relative to body scale",
    defaultWeight: 1.0,
    defaultTolerance: 0.05,
  },
  right_leg_ratio: {
    label: "Right Leg",
    description: "Right leg length relative to body scale",
    defaultWeight: 1.0,
    defaultTolerance: 0.05,
  },
};

export const RATIO_KEYS = Object.keys(RATIO_META) as (keyof DerivedRatios)[];

// ---------------------------------------------------------------------------
// Settings model
// ---------------------------------------------------------------------------

/**
 * Three accuracy-scoring formulae.
 *
 * tolerance  — linear decay: 100% at 0 error → 0% at `tolerance`.
 * percentage — score decays proportionally to relative error.
 * linear     — identical to tolerance but ceiling is 2× tolerance.
 */
export type ComparisonMode = "tolerance" | "percentage" | "linear";

export interface RatioSettings {
  enabled: boolean;
  weight: number;     // 0.1 – 3.0
  tolerance: number;  // absolute-error value where accuracy reaches 0%
}

export interface SystemSettings {
  ratios: Record<keyof DerivedRatios, RatioSettings>;
  comparisonMode: ComparisonMode;
}

export function buildDefaultSettings(): SystemSettings {
  const ratios = {} as Record<keyof DerivedRatios, RatioSettings>;
  for (const key of RATIO_KEYS) {
    const m = RATIO_META[key];
    ratios[key] = {
      enabled: true,
      weight: m.defaultWeight,
      tolerance: m.defaultTolerance,
    };
  }
  return { ratios, comparisonMode: "tolerance" };
}

export function buildEmptyRatios(): DerivedRatios {
  return {
    shoulder_width_ratio: 0,
    hip_width_ratio: 0,
    torso_ratio: 0,
    shoulder_to_hip_ratio: 0,
    left_arm_ratio: 0,
    right_arm_ratio: 0,
    left_leg_ratio: 0,
    right_leg_ratio: 0,
  };
}

// ---------------------------------------------------------------------------
// Report types
// ---------------------------------------------------------------------------

export interface RatioAccuracyResult {
  key: keyof DerivedRatios;
  label: string;
  predicted: number;
  truth: number;
  absoluteError: number;
  percentageError: number;    // e.g. 4.7 means 4.7%
  accuracy: number;           // 0–100
  withinTolerance: boolean;
  /** Accuracy × (this ratio's weight / total weight) – used for overall score. */
  weightedContribution: number;
}

export interface AccuracyReport {
  results: RatioAccuracyResult[];
  overallAccuracy: number;       // weighted mean, 0–100
  simpleAccuracy: number;        // plain mean, 0–100
  avgAbsoluteError: number;
  avgPercentageError: number;
  enabledCount: number;
  withinToleranceCount: number;
  totalWeight: number;
  grade: "Excellent" | "Good" | "Fair" | "Poor";
}

// ---------------------------------------------------------------------------
// Computation
// ---------------------------------------------------------------------------

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function r4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function scoreAccuracy(
  predicted: number,
  truth: number,
  mode: ComparisonMode,
  tolerance: number
): number {
  const absErr = Math.abs(predicted - truth);

  if (mode === "tolerance") {
    return clamp(100 * (1 - absErr / tolerance), 0, 100);
  }

  if (mode === "percentage") {
    if (truth === 0) return absErr === 0 ? 100 : 0;
    const relErr = absErr / Math.abs(truth);
    // 100% at 0 relative error → 0% when relative error equals tolerance×2
    return clamp(100 * (1 - relErr / (tolerance * 2)), 0, 100);
  }

  // linear — softer than tolerance; 0% at 2×tolerance
  return clamp(100 * (1 - absErr / (tolerance * 2)), 0, 100);
}

function gradeFromAccuracy(
  acc: number
): AccuracyReport["grade"] {
  if (acc >= 90) return "Excellent";
  if (acc >= 75) return "Good";
  if (acc >= 55) return "Fair";
  return "Poor";
}

/**
 * Compute the full accuracy report.
 *
 * A ratio is included only when:
 *  - `settings.ratios[key].enabled === true`
 *  - the corresponding `truth[key]` value is non-zero (entered by the user)
 *
 * Returns `null` when no eligible ratios are found.
 */
export function computeAccuracyReport(
  predicted: DerivedRatios,
  truth: Partial<DerivedRatios>,
  settings: SystemSettings
): AccuracyReport | null {
  const eligibleKeys = RATIO_KEYS.filter(
    (k) =>
      settings.ratios[k].enabled &&
      truth[k] !== undefined &&
      truth[k] !== 0
  );

  if (eligibleKeys.length === 0) return null;

  const totalWeight = eligibleKeys.reduce(
    (sum, k) => sum + settings.ratios[k].weight,
    0
  );

  const results: RatioAccuracyResult[] = eligibleKeys.map((key) => {
    const cfg = settings.ratios[key];
    const p = predicted[key] ?? 0;
    const t = truth[key] ?? 0;
    const absoluteError = r4(Math.abs(p - t));
    const percentageError =
      t !== 0 ? r2((Math.abs(p - t) / Math.abs(t)) * 100) : 0;
    const accuracy = r1(
      scoreAccuracy(p, t, settings.comparisonMode, cfg.tolerance)
    );
    const withinTolerance = absoluteError <= cfg.tolerance;
    const weightedContribution = r4((accuracy * cfg.weight) / totalWeight);

    return {
      key,
      label: RATIO_META[key].label,
      predicted: p,
      truth: t,
      absoluteError,
      percentageError,
      accuracy,
      withinTolerance,
      weightedContribution,
    };
  });

  const overallAccuracy = r1(
    results.reduce((s, r) => s + r.weightedContribution, 0)
  );
  const simpleAccuracy = r1(
    results.reduce((s, r) => s + r.accuracy, 0) / results.length
  );
  const avgAbsoluteError = r4(
    results.reduce((s, r) => s + r.absoluteError, 0) / results.length
  );
  const avgPercentageError = r2(
    results.reduce((s, r) => s + r.percentageError, 0) / results.length
  );
  const withinToleranceCount = results.filter((r) => r.withinTolerance).length;

  return {
    results,
    overallAccuracy,
    simpleAccuracy,
    avgAbsoluteError,
    avgPercentageError,
    enabledCount: eligibleKeys.length,
    withinToleranceCount,
    totalWeight,
    grade: gradeFromAccuracy(overallAccuracy),
  };
}

// ---------------------------------------------------------------------------
// Export helpers
// ---------------------------------------------------------------------------

export function exportAsCSV(report: AccuracyReport): string {
  const header =
    "Ratio,Predicted,Ground Truth,Absolute Error,% Error,Accuracy (%),Within Tolerance";
  const rows = report.results.map((r) =>
    [
      r.label,
      r.predicted,
      r.truth,
      r.absoluteError,
      r.percentageError,
      r.accuracy,
      r.withinTolerance ? "Yes" : "No",
    ].join(",")
  );
  const summary = [
    "",
    `Overall Accuracy (weighted),${report.overallAccuracy}`,
    `Simple Accuracy,${report.simpleAccuracy}`,
    `Avg Absolute Error,${report.avgAbsoluteError}`,
    `Avg % Error,${report.avgPercentageError}`,
    `Grade,${report.grade}`,
    `Within Tolerance,${report.withinToleranceCount}/${report.enabledCount}`,
  ];
  return [header, ...rows, ...summary].join("\n");
}

export function exportAsJSON(
  predicted: DerivedRatios,
  truth: Partial<DerivedRatios>,
  report: AccuracyReport,
  settings: SystemSettings
): string {
  return JSON.stringify(
    {
      meta: {
        exportedAt: new Date().toISOString(),
        comparisonMode: settings.comparisonMode,
      },
      inputs: { predicted, truth },
      report: {
        overallAccuracy: report.overallAccuracy,
        simpleAccuracy: report.simpleAccuracy,
        grade: report.grade,
        avgAbsoluteError: report.avgAbsoluteError,
        avgPercentageError: report.avgPercentageError,
        withinToleranceCount: report.withinToleranceCount,
        enabledCount: report.enabledCount,
        ratioResults: report.results,
      },
    },
    null,
    2
  );
}

// ---------------------------------------------------------------------------
// Validation helper
// ---------------------------------------------------------------------------

/**
 * Try to parse a JSON blob into a DerivedRatios-shaped object.
 * Returns `{ ok: true, data }` or `{ ok: false, error }`.
 */
export function parseRatiosFromJSON(
  raw: string
): { ok: true; data: DerivedRatios } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Invalid JSON." };
  }

  if (typeof parsed !== "object" || parsed === null) {
    return { ok: false, error: "Expected a JSON object." };
  }

  const obj = parsed as Record<string, unknown>;

  // Accept both flat { shoulder_width_ratio: ... } and nested { ratios: { ... } }
  const source =
    typeof obj.ratios === "object" && obj.ratios !== null
      ? (obj.ratios as Record<string, unknown>)
      : obj;

  const result = buildEmptyRatios();
  let found = 0;

  for (const key of RATIO_KEYS) {
    const val = source[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      result[key] = Math.round(val * 10000) / 10000;
      found++;
    }
  }

  if (found === 0) {
    return {
      ok: false,
      error: "No recognised ratio keys found. Expected keys like shoulder_width_ratio.",
    };
  }

  return { ok: true, data: result };
}
