"use client";

/**
 * Accuracy Analyzer — Admin page
 * Path: apps/hub/src/app/admin/accuracy/page.tsx
 *
 * Compares body ratios predicted by measurements.ts against
 * manually-entered ground-truth values and produces a detailed
 * accuracy report. Integrates with the existing Admin dashboard theme.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { cn } from "@zmall/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@zmall/ui/card";

import { AdminLayout } from "~/app/admin/_components/admin-layout";

import {
  RATIO_KEYS,
  RATIO_META,
  buildDefaultSettings,
  buildEmptyRatios,
  computeAccuracyReport,
  exportAsCSV,
  exportAsJSON,
  parseRatiosFromJSON,
} from "./_lib/accuracy";

import type {
  AccuracyReport,
  DerivedRatios,
  RatioAccuracyResult,
  SystemSettings,
} from "./_lib/accuracy";

// ---------------------------------------------------------------------------
// Local-storage keys
// ---------------------------------------------------------------------------

const LS_SETTINGS = "zmall_accuracy_settings";
const LS_PREDICTED = "zmall_accuracy_predicted";
const LS_TRUTH = "zmall_accuracy_truth";

function loadFromLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveToLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded — silently ignore
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function accuracyColor(acc: number): string {
  if (acc >= 90) return "text-emerald-600";
  if (acc >= 75) return "text-green-600";
  if (acc >= 55) return "text-yellow-600";
  return "text-red-600";
}

function accuracyBg(acc: number): string {
  if (acc >= 90) return "bg-emerald-500";
  if (acc >= 75) return "bg-green-500";
  if (acc >= 55) return "bg-yellow-400";
  return "bg-red-500";
}

function gradeColor(grade: AccuracyReport["grade"]): string {
  const map: Record<AccuracyReport["grade"], string> = {
    Excellent: "text-emerald-600 bg-emerald-50 border-emerald-200",
    Good: "text-green-700 bg-green-50 border-green-200",
    Fair: "text-yellow-700 bg-yellow-50 border-yellow-200",
    Poor: "text-red-700 bg-red-50 border-red-200",
  };
  return map[grade];
}

function fmt(n: number, decimals = 4): string {
  return n.toFixed(decimals);
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface RatioInputGridProps {
  label: string;
  values: DerivedRatios;
  onChange: (key: keyof DerivedRatios, value: string) => void;
  disabled?: boolean;
}

function RatioInputGrid({
  label,
  values,
  onChange,
  disabled,
}: RatioInputGridProps) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
        {label}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {RATIO_KEYS.map((key) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-600">
              {RATIO_META[key].label}
            </span>
            <input
              type="number"
              step="0.001"
              min="0"
              max="5"
              value={values[key] === 0 ? "" : values[key]}
              placeholder="0.000"
              disabled={disabled}
              onChange={(e) => onChange(key, e.target.value)}
              className={cn(
                "h-8 rounded-md border border-gray-200 bg-white px-2 text-right font-mono text-sm text-gray-900 tabular-nums",
                "placeholder:text-gray-300 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100",
                "disabled:bg-gray-50 disabled:text-gray-400"
              )}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

interface AccuracyBarProps {
  result: RatioAccuracyResult;
}

function AccuracyBar({ result }: AccuracyBarProps) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-gray-100 bg-white p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-700">
          {result.label}
        </span>
        <span className={cn("text-sm font-bold tabular-nums", accuracyColor(result.accuracy))}>
          {result.accuracy.toFixed(1)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn("h-full rounded-full transition-all duration-500", accuracyBg(result.accuracy))}
          style={{ width: `${result.accuracy}%` }}
        />
      </div>

      {/* Detail row */}
      <div className="flex items-center justify-between text-[10px] text-gray-400">
        <span>
          P: <span className="font-mono text-gray-600">{fmt(result.predicted)}</span>
          {"  "}T: <span className="font-mono text-gray-600">{fmt(result.truth)}</span>
        </span>
        <span className={cn("font-medium", result.withinTolerance ? "text-emerald-500" : "text-red-400")}>
          {result.withinTolerance ? "✓ In range" : "✗ Out of range"}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function AccuracyAnalyzerPage() {
  // ---- State ---------------------------------------------------------------

  const [predicted, setPredicted] = useState<DerivedRatios>(() =>
    loadFromLS<DerivedRatios>(LS_PREDICTED, buildEmptyRatios())
  );
  const [truth, setTruth] = useState<DerivedRatios>(() =>
    loadFromLS<DerivedRatios>(LS_TRUTH, buildEmptyRatios())
  );
  const [settings, setSettings] = useState<SystemSettings>(() =>
    loadFromLS<SystemSettings>(LS_SETTINGS, buildDefaultSettings())
  );

  const [report, setReport] = useState<AccuracyReport | null>(null);
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [pasteTarget, setPasteTarget] = useState<"predicted" | "truth">("predicted");
  const [showSettings, setShowSettings] = useState(false);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchParams = useSearchParams();

  // ---- Re-read predicted from localStorage when navigating back from camera ----
  useEffect(() => {
    if (searchParams.get("from") === "camera") {
      const fresh = loadFromLS<DerivedRatios>(LS_PREDICTED, buildEmptyRatios());
      setPredicted(fresh);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Persistence ---------------------------------------------------------

  useEffect(() => { saveToLS(LS_PREDICTED, predicted); }, [predicted]);
  useEffect(() => { saveToLS(LS_TRUTH, truth); }, [truth]);
  useEffect(() => { saveToLS(LS_SETTINGS, settings); }, [settings]);

  // ---- Handlers ------------------------------------------------------------

  const handlePredictedChange = useCallback(
    (key: keyof DerivedRatios, raw: string) => {
      const v = parseFloat(raw);
      setPredicted((prev) => ({ ...prev, [key]: Number.isFinite(v) ? v : 0 }));
    },
    []
  );

  const handleTruthChange = useCallback(
    (key: keyof DerivedRatios, raw: string) => {
      const v = parseFloat(raw);
      setTruth((prev) => ({ ...prev, [key]: Number.isFinite(v) ? v : 0 }));
    },
    []
  );

  const handlePaste = () => {
    const result = parseRatiosFromJSON(pasteText);
    if (!result.ok) {
      setPasteError(result.error);
      return;
    }
    if (pasteTarget === "predicted") {
      setPredicted(result.data);
    } else {
      setTruth(result.data);
    }
    setPasteError(null);
    setPasteText("");
    setShowPastePanel(false);
  };

  const handleRunAnalysis = () => {
    const r = computeAccuracyReport(predicted, truth, settings);
    setReport(r);
    setHasRun(true);
  };

  const handleReset = () => {
    setPredicted(buildEmptyRatios());
    setTruth(buildEmptyRatios());
    setSettings(buildDefaultSettings());
    setReport(null);
    setHasRun(false);
    setPasteText("");
    setPasteError(null);
    localStorage.removeItem(LS_PREDICTED);
    localStorage.removeItem(LS_TRUTH);
    localStorage.removeItem(LS_SETTINGS);
  };

  const handleSettingToggle = (key: keyof DerivedRatios) => {
    setSettings((prev) => ({
      ...prev,
      ratios: {
        ...prev.ratios,
        [key]: { ...prev.ratios[key], enabled: !prev.ratios[key].enabled },
      },
    }));
  };

  const handleSettingWeight = (key: keyof DerivedRatios, raw: string) => {
    const v = parseFloat(raw);
    if (!Number.isFinite(v) || v <= 0) return;
    setSettings((prev) => ({
      ...prev,
      ratios: {
        ...prev.ratios,
        [key]: { ...prev.ratios[key], weight: Math.round(v * 10) / 10 },
      },
    }));
  };

  const handleSettingTolerance = (key: keyof DerivedRatios, raw: string) => {
    const v = parseFloat(raw);
    if (!Number.isFinite(v) || v <= 0) return;
    setSettings((prev) => ({
      ...prev,
      ratios: {
        ...prev.ratios,
        [key]: { ...prev.ratios[key], tolerance: Math.round(v * 10000) / 10000 },
      },
    }));
  };

  const handleExport = (format: "csv" | "json") => {
    if (!report) return;
    let content: string;
    let filename: string;
    let type: string;
    if (format === "csv") {
      content = exportAsCSV(report);
      filename = `zmall-accuracy-${Date.now()}.csv`;
      type = "text/csv";
    } else {
      content = exportAsJSON(predicted, truth, report, settings);
      filename = `zmall-accuracy-${Date.now()}.json`;
      type = "application/json";
    }
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJSON = () => {
    if (!report) return;
    const text = exportAsJSON(predicted, truth, report, settings);
    void navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback("Copied!");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyFeedback(null), 2000);
    });
  };

  // ---- Render --------------------------------------------------------------

  return (
    <AdminLayout>
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accuracy Analyzer</h1>
          <p className="mt-1 max-w-xl text-sm text-gray-500">
            Compare body-ratio predictions from{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs text-gray-700">
              measurements.ts
            </code>{" "}
            against manually entered ground-truth values. Configure weights and
            tolerances per ratio to reflect real-world fitting priorities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPastePanel((p) => !p)}
            className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:border-gray-300 hover:text-gray-900"
          >
            <PasteIcon className="h-3.5 w-3.5" />
            Paste JSON
          </button>

          <button
            onClick={() => setShowSettings((p) => !p)}
            className={cn(
              "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors",
              showSettings
                ? "border-red-300 bg-red-50 text-red-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900"
            )}
          >
            <GearIcon className="h-3.5 w-3.5" />
            {showSettings ? "Hide Settings" : "System Options"}
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500 shadow-sm hover:border-red-200 hover:text-red-600"
          >
            <ResetIcon className="h-3.5 w-3.5" />
            Reset All
          </button>
        </div>
      </div>

      {/* ── Paste panel ─────────────────────────────────────────────────── */}
      {showPastePanel && (
        <Card className="mt-4 border-amber-200 bg-amber-50">
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm text-amber-900">
              Import Ratios from JSON
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <div className="mb-3 flex gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-amber-800">
                <input
                  type="radio"
                  name="pasteTarget"
                  value="predicted"
                  checked={pasteTarget === "predicted"}
                  onChange={() => setPasteTarget("predicted")}
                  className="accent-red-600"
                />
                Fill Predicted
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-amber-800">
                <input
                  type="radio"
                  name="pasteTarget"
                  value="truth"
                  checked={pasteTarget === "truth"}
                  onChange={() => setPasteTarget("truth")}
                  className="accent-red-600"
                />
                Fill Ground Truth
              </label>
            </div>

            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => { setPasteText(e.target.value); setPasteError(null); }}
              placeholder={`Paste the full MeasurementResult or DerivedRatios object.\n\nExamples:\n{ "shoulder_width_ratio": 0.312, "hip_width_ratio": 0.271, ... }\nor\n{ "ratios": { "shoulder_width_ratio": 0.312, ... } }`}
              className="w-full rounded-md border border-amber-200 bg-white p-2.5 font-mono text-xs text-gray-800 placeholder:text-gray-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-100"
            />

            {pasteError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{pasteError}</p>
            )}

            <div className="mt-2 flex gap-2">
              <button
                onClick={handlePaste}
                className="rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Apply
              </button>
              <button
                onClick={() => { setShowPastePanel(false); setPasteError(null); setPasteText(""); }}
                className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── System Options panel ────────────────────────────────────────── */}
      {showSettings && (
        <Card className="mt-4 border-gray-200">
          <CardHeader className="pb-2 pt-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm text-gray-900">System Options</CardTitle>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-500">Comparison mode:</span>
                  <select
                    value={settings.comparisonMode}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        comparisonMode: e.target.value as SystemSettings["comparisonMode"],
                      }))
                    }
                    className="rounded border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 focus:border-red-400 focus:outline-none"
                  >
                    <option value="tolerance">Tolerance (linear decay)</option>
                    <option value="percentage">Percentage (relative error)</option>
                    <option value="linear">Linear (2× ceiling)</option>
                  </select>
                </div>
                <button
                  onClick={() => setSettings(buildDefaultSettings())}
                  className="text-xs text-gray-400 underline hover:text-red-600"
                >
                  Reset to defaults
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-5">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="py-2 text-left font-semibold text-gray-500">Ratio</th>
                    <th className="py-2 text-center font-semibold text-gray-500">Enabled</th>
                    <th className="py-2 text-right font-semibold text-gray-500">
                      Weight
                      <span className="ml-1 font-normal text-gray-400">(0.1–3)</span>
                    </th>
                    <th className="py-2 text-right font-semibold text-gray-500">
                      Tolerance
                      <span className="ml-1 font-normal text-gray-400">(abs. err)</span>
                    </th>
                    <th className="py-2 text-left font-semibold text-gray-500 pl-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {RATIO_KEYS.map((key) => {
                    const cfg = settings.ratios[key];
                    const meta = RATIO_META[key];
                    return (
                      <tr key={key} className={cn(!cfg.enabled && "opacity-40")}>
                        <td className="py-2 font-medium text-gray-700">{meta.label}</td>
                        <td className="py-2 text-center">
                          <input
                            type="checkbox"
                            checked={cfg.enabled}
                            onChange={() => handleSettingToggle(key)}
                            className="h-3.5 w-3.5 accent-red-700"
                          />
                        </td>
                        <td className="py-2 text-right">
                          <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            max="3"
                            value={cfg.weight}
                            onChange={(e) => handleSettingWeight(key, e.target.value)}
                            disabled={!cfg.enabled}
                            className="h-6 w-14 rounded border border-gray-200 bg-white px-1.5 text-right font-mono text-xs focus:border-red-400 focus:outline-none disabled:opacity-40"
                          />
                        </td>
                        <td className="py-2 text-right">
                          <input
                            type="number"
                            step="0.005"
                            min="0.001"
                            max="0.5"
                            value={cfg.tolerance}
                            onChange={(e) => handleSettingTolerance(key, e.target.value)}
                            disabled={!cfg.enabled}
                            className="h-6 w-16 rounded border border-gray-200 bg-white px-1.5 text-right font-mono text-xs focus:border-red-400 focus:outline-none disabled:opacity-40"
                          />
                        </td>
                        <td className="py-2 pl-3 text-gray-400">{meta.description}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-3 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-500">
              <strong className="text-gray-700">Comparison modes: </strong>
              <span>
                <strong>Tolerance</strong> — accuracy drops linearly from 100% at zero error
                to 0% at the tolerance value.{" "}
                <strong>Percentage</strong> — uses relative error; tolerance acts as a
                relative-error ceiling scaled ×2.{" "}
                <strong>Linear</strong> — softer version of Tolerance; 0% is reached at 2× tolerance.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Input section ───────────────────────────────────────────────── */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm text-gray-900">
                Predicted Ratios
              </CardTitle>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-600">
                From measurements.ts
              </span>
            </div>
            <p className="mt-0.5 text-xs text-gray-400">
              Output of <code className="font-mono">deriveMeasurements()</code> — the{" "}
              <code className="font-mono">ratios</code> field.
            </p>
          </CardHeader>
          <CardContent className="pb-5">
            <RatioInputGrid
              label="Enter predicted values"
              values={predicted}
              onChange={handlePredictedChange}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 pt-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm text-gray-900">
                Ground-Truth Ratios
              </CardTitle>
              <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                Manually measured
              </span>
            </div>
            <p className="mt-0.5 text-xs text-gray-400">
              Real-world reference values from physical measurements or a
              validated baseline dataset.
            </p>
          </CardHeader>
          <CardContent className="pb-5">
            <RatioInputGrid
              label="Enter true values"
              values={truth}
              onChange={handleTruthChange}
            />
          </CardContent>
        </Card>
      </div>

      {/* ── Run button ──────────────────────────────────────────────────── */}
      <div className="mt-5 flex md:items-center md:justify-between md:flex-row flex-col gap-3 items-center">
        <p className="text-xs text-gray-400">
          Only ratios with non-zero ground-truth values and the{" "}
          <em>enabled</em> toggle set are included in the analysis.
        </p>
        <div className="flex items-center gap-2 ">
          <Link href="accuracy/camera/">
            <button
              onClick={handleRunAnalysis}
              className="flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-800 active:scale-[0.98]"
                >
              <TargetIcon className="h-4 w-4" />
              Take Size Fingerprint
            </button>
          </Link>
          <button
            onClick={handleRunAnalysis}
            className="flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-800 active:scale-[0.98]"
          >
            <TargetIcon className="h-4 w-4" />
            Run Accuracy Analysis
          </button>
        </div>
        
      </div>

      {/* ── No data message ─────────────────────────────────────────────── */}
      {hasRun && !report && (
        <div className="mt-6 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-6 py-8 text-center">
          <p className="text-sm font-medium text-gray-500">No eligible ratios found.</p>
          <p className="mt-1 text-xs text-gray-400">
            Make sure at least one ratio has a non-zero ground-truth value and
            is enabled in System Options.
          </p>
        </div>
      )}

      {/* ── Report ──────────────────────────────────────────────────────── */}
      {report && (
        <>
          {/* Summary cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className={cn("border", gradeColor(report.grade))}>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-60">
                  Overall Accuracy
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums">
                  {report.overallAccuracy}%
                </p>
                <p className="mt-0.5 text-sm font-semibold">{report.grade}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Simple Accuracy
                </p>
                <p className={cn("mt-1 text-3xl font-bold tabular-nums", accuracyColor(report.simpleAccuracy))}>
                  {report.simpleAccuracy}%
                </p>
                <p className="mt-0.5 text-xs text-gray-400">Unweighted mean</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Avg Absolute Error
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">
                  {fmt(report.avgAbsoluteError)}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {fmt(report.avgPercentageError, 2)}% relative
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Within Tolerance
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">
                  {report.withinToleranceCount}
                  <span className="ml-1 text-lg font-medium text-gray-400">
                    / {report.enabledCount}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {Math.round((report.withinToleranceCount / report.enabledCount) * 100)}% of ratios
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Per-ratio accuracy bars */}
          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">
              Per-Ratio Accuracy
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {report.results.map((r) => (
                <AccuracyBar key={r.key} result={r} />
              ))}
            </div>
          </div>

          {/* Comparison table */}
          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">
              Detailed Comparison
            </h2>
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Ratio
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Predicted
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Ground Truth
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Abs. Error
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      % Error
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Accuracy
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                      In Range
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {report.results.map((r) => (
                    <tr key={r.key} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className="font-semibold text-gray-800">{r.label}</span>
                        <br />
                        <span className="font-mono text-[10px] text-gray-400">{r.key}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-gray-700">
                        {fmt(r.predicted)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-gray-700">
                        {fmt(r.truth)}
                      </td>
                      <td className={cn(
                        "px-4 py-3 text-right font-mono font-medium",
                        r.withinTolerance ? "text-gray-600" : "text-red-600"
                      )}>
                        {fmt(r.absoluteError)}
                      </td>
                      <td className={cn(
                        "px-4 py-3 text-right font-mono font-medium",
                        r.percentageError <= 5 ? "text-gray-600" : "text-amber-700"
                      )}>
                        {r.percentageError.toFixed(2)}%
                      </td>
                      <td className={cn(
                        "px-4 py-3 text-right font-bold tabular-nums",
                        accuracyColor(r.accuracy)
                      )}>
                        {r.accuracy.toFixed(1)}%
                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={cn("h-full rounded-full", accuracyBg(r.accuracy))}
                            style={{ width: `${r.accuracy}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {r.withinTolerance ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                            ✓ Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                            ✗ No
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

                {/* Totals row */}
                <tfoot>
                  <tr className="border-t-2 border-gray-200 bg-gray-50">
                    <td className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Weighted overall
                    </td>
                    <td colSpan={3} />
                    <td className="px-4 py-3 text-right text-xs font-semibold text-gray-500">
                      {report.avgPercentageError.toFixed(2)}% avg
                    </td>
                    <td className={cn(
                      "px-4 py-3 text-right text-base font-bold tabular-nums",
                      accuracyColor(report.overallAccuracy)
                    )}>
                      {report.overallAccuracy}%
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-gray-600">
                      {report.withinToleranceCount}/{report.enabledCount}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Export / copy bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Export results:</span>
            <button
              onClick={() => handleExport("csv")}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:border-gray-300 hover:text-gray-900"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download CSV
            </button>
            <button
              onClick={() => handleExport("json")}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:border-gray-300 hover:text-gray-900"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download JSON
            </button>
            <button
              onClick={handleCopyJSON}
              className="flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm hover:border-gray-300 hover:text-gray-900"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              {copyFeedback ?? "Copy JSON"}
            </button>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

// ---------------------------------------------------------------------------
// Inline icon components
// ---------------------------------------------------------------------------

function GearIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" />
    </svg>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="6.5" />
      <circle cx="8" cy="8" r="3.5" />
      <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />
      <path d="M8 1.5V4M8 12v2.5M1.5 8H4M12 8h2.5" strokeLinecap="round" />
    </svg>
  );
}

function ResetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 8a6 6 0 1 0 1-3.5" strokeLinecap="round" />
      <path d="M2 2v4h4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PasteIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="3" width="9" height="11" rx="1.5" />
      <path d="M6 3V2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1" strokeLinecap="round" />
      <path d="M7 8h3M7 10.5h3M7 5.5h1.5" strokeLinecap="round" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 2v8M5 7l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 12v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-1" strokeLinecap="round" />
    </svg>
  );
}

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5.5" y="5.5" width="8" height="9" rx="1.5" />
      <path d="M10 5.5V3.5A1.5 1.5 0 0 0 8.5 2h-5A1.5 1.5 0 0 0 2 3.5v7A1.5 1.5 0 0 0 3.5 12H5.5" />
    </svg>
  );
}
