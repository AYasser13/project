"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@zmall/ui/button";
import { Card, CardContent } from "@zmall/ui/card";

import { drawSkeleton } from "../_lib/draw";
import {
  deriveMeasurements,
  type DerivedRatios,
  type BodyShape,
  type Landmark,
} from "../_lib/measurements";
import {
  createSkinToneEstimator,
  type SkinToneResult,
} from "../_lib/skin-tone";

// --- Pinned versions: WASM version MUST match the installed npm package ---
const MP_WASM_VERSION = "0.10.32";
const MP_WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_WASM_VERSION}/wasm`;
const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

type CameraState =
  | "idle"
  | "loading"
  | "streaming"
  | "review"
  | "saving"
  | "done"
  | "error";

interface CapturedData {
  ratios: DerivedRatios;
  bodyShape: BodyShape;
  confidence: number;
  skinTone: SkinToneResult | null;
}

// FIX (Bug 6): how many recent high-confidence frames to keep for averaging.
// At ~30 fps the auto-capture window (5 s) easily produces this many frames;
// averaging eliminates the per-frame landmark jitter that was producing
// inconsistent ratio values.
const LANDMARK_BUFFER_SIZE = 12;

/**
 * Element-wise mean of a list of landmark arrays.
 * Returns null if the buffer is empty.
 */
function averageLandmarks(buffer: Landmark[][]): Landmark[] | null {
  if (buffer.length === 0) return null;
  const n = buffer.length;
  const count = buffer[0]!.length;
  return Array.from({ length: count }, (_, idx) => ({
    x:          buffer.reduce((s, lms) => s + (lms[idx]?.x          ?? 0), 0) / n,
    y:          buffer.reduce((s, lms) => s + (lms[idx]?.y          ?? 0), 0) / n,
    z:          buffer.reduce((s, lms) => s + (lms[idx]?.z          ?? 0), 0) / n,
    visibility: buffer.reduce((s, lms) => s + (lms[idx]?.visibility ?? 0), 0) / n,
  }));
}

export function CameraCapture() {
  const router = useRouter();

  const videoRef   = useRef<HTMLVideoElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const streamRef  = useRef<MediaStream | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const landmarkerRef    = useRef<any>(null);
  const rafRef           = useRef<number>(0);
  const lastLandmarksRef = useRef<Landmark[] | null>(null);
  const skinEstimatorRef = useRef(createSkinToneEstimator(5));

  // FIX (Bug 6): rolling buffer of high-confidence landmark sets, averaged
  // at capture time for stable measurements.
  const landmarkBufferRef = useRef<Landmark[][]>([]);

  const [state, setState]           = useState<CameraState>("idle");
  const [error, setError]           = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [captured, setCaptured]     = useState<CapturedData | null>(null);
  const [saveError, setSaveError]   = useState<string | null>(null);

  // Auto-capture: track consecutive high-confidence frames
  const AUTO_CAPTURE_THRESHOLD       = 0.7;
  const AUTO_CAPTURE_DURATION_MS     = 5000;
  const AUTO_CAPTURE_RESET_THRESHOLD = 0.55; // hysteresis: only reset if confidence drops below this
  const stableStartRef    = useRef<number | null>(null);
  const [autoVisible, setAutoVisible] = useState(false);
  const progressBarRef    = useRef<HTMLDivElement>(null);
  const countdownTextRef  = useRef<HTMLSpanElement>(null);
  const autoCapturedRef   = useRef(false);
  const missedFramesRef   = useRef(0);

  // Cleanup on unmount: stop camera, close landmarker, cancel RAF
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (landmarkerRef.current && typeof landmarkerRef.current.close === "function") {
        landmarkerRef.current.close();
      }
    };
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    lastLandmarksRef.current  = null;
    landmarkBufferRef.current = [];
    setConfidence(0);
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
    }
  }, []);

  // --- Shared detection loop (used by both startCamera and handleRetake) ---
  function startDetectionLoop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    stableStartRef.current    = null;
    landmarkBufferRef.current = []; // FIX (Bug 6): clear buffer on loop restart
    setAutoVisible(false);
    if (progressBarRef.current) {
      progressBarRef.current.style.transition = "none";
      progressBarRef.current.style.width = "0%";
    }
    autoCapturedRef.current = false;
    missedFramesRef.current = 0;

    let lastTs = -1;
    const detect = () => {
      const v  = videoRef.current;
      const c  = canvasRef.current;
      const lm = landmarkerRef.current;
      if (!v || !c || !lm || v.readyState < 2) {
        rafRef.current = requestAnimationFrame(detect);
        return;
      }

      if (c.width  !== v.videoWidth)  c.width  = v.videoWidth;
      if (c.height !== v.videoHeight) c.height = v.videoHeight;

      const now = performance.now();
      if (now <= lastTs) {
        rafRef.current = requestAnimationFrame(detect);
        return;
      }
      lastTs = now;

      const result = lm.detectForVideo(v, now);
      const ctx = c.getContext("2d");
      if (ctx) {
        const lms = result.landmarks[0] as Landmark[] | undefined;
        if (lms && lms.length >= 33) {
          missedFramesRef.current  = 0;
          lastLandmarksRef.current = lms;
          drawSkeleton(ctx, lms, c.width, c.height);
          const m = deriveMeasurements(lms);
          setConfidence(m.confidence);

          if (m.confidence >= 0.4) {
            skinEstimatorRef.current.sample(v, lms);
          }

          // FIX (Bug 6): accumulate high-confidence frames in the rolling
          // buffer. Capture (manual or auto) consumes the averaged buffer
          // rather than a single noisy frame.
          if (m.confidence >= AUTO_CAPTURE_THRESHOLD) {
            landmarkBufferRef.current.push(lms);
            if (landmarkBufferRef.current.length > LANDMARK_BUFFER_SIZE) {
              landmarkBufferRef.current.shift();
            }
          } else if (m.confidence < AUTO_CAPTURE_RESET_THRESHOLD) {
            // Confidence dropped — discard stale frames so they can't
            // pollute a future capture after the person re-positions.
            landmarkBufferRef.current = [];
          }

          // Auto-capture: track consecutive high-confidence detections
          if (m.confidence >= AUTO_CAPTURE_THRESHOLD && !autoCapturedRef.current) {
            if (stableStartRef.current === null) {
              stableStartRef.current = now;
              setAutoVisible(true);
              requestAnimationFrame(() => {
                if (progressBarRef.current) {
                  progressBarRef.current.style.transition = `width ${AUTO_CAPTURE_DURATION_MS}ms linear`;
                  progressBarRef.current.style.width = "100%";
                }
              });
            }
            const elapsed  = now - stableStartRef.current;
            const secsLeft = Math.max(0, Math.ceil((AUTO_CAPTURE_DURATION_MS - elapsed) / 1000));
            if (countdownTextRef.current) {
              countdownTextRef.current.textContent = `Auto-capture in ${secsLeft}s`;
            }

            if (elapsed >= AUTO_CAPTURE_DURATION_MS) {
              autoCapturedRef.current = true;
              setTimeout(() => triggerAutoCapture(), 400);
              return;
            }
          } else if (m.confidence < AUTO_CAPTURE_RESET_THRESHOLD) {
            stableStartRef.current = null;
            setAutoVisible(false);
            if (progressBarRef.current) {
              progressBarRef.current.style.transition = "none";
              progressBarRef.current.style.width = "0%";
            }
          }
        } else {
          missedFramesRef.current += 1;
          if (missedFramesRef.current > 8) {
            ctx.clearRect(0, 0, c.width, c.height);
            lastLandmarksRef.current  = null;
            landmarkBufferRef.current = []; // FIX (Bug 6): clear stale buffer
            setConfidence(0);
            stableStartRef.current = null;
            setAutoVisible(false);
            if (progressBarRef.current) {
              progressBarRef.current.style.transition = "none";
              progressBarRef.current.style.width = "0%";
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(detect);
    };

    detect();
  }

  // FIX (Bug 6): use the averaged buffer if available, else fall back to
  // the last single frame so manual capture still works before the buffer
  // has filled.
  function getBestLandmarks(): Landmark[] | null {
    const averaged = averageLandmarks(landmarkBufferRef.current);
    return averaged ?? lastLandmarksRef.current;
  }

  function triggerAutoCapture() {
    const landmarks = getBestLandmarks(); // FIX (Bug 6): averaged, not single-frame
    if (!landmarks || landmarks.length < 33) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;

    const m        = deriveMeasurements(landmarks);
    const skinTone = skinEstimatorRef.current.getResult();

    setCaptured({
      ratios:     m.ratios,
      bodyShape:  m.bodyShape,
      confidence: m.confidence,
      skinTone,
    });
    setState("review");
  }

  // --- Dev-only camera test (no MediaPipe) ---
  const testCameraOnly = useCallback(async () => {
    setState("loading");
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) throw new Error("Video element not found");
      video.srcObject = stream;
      await video.play();
      setState("streaming");
      setError(null);
    } catch (e) {
      const msg = e instanceof Error ? `[camera-test] ${e.name}: ${e.message}` : "Camera test failed";
      setError(msg);
      setState("error");
    }
  }, []);

  const startCamera = useCallback(async () => {
    setState("loading");
    setError(null);

    let stage = "import";
    try {
      // A: import mediapipe
      console.log("[zmall-cam] A: importing @mediapipe/tasks-vision…");
      const { PoseLandmarker, FilesetResolver } = await import(
        "@mediapipe/tasks-vision"
      );

      // B: load WASM
      stage = "wasm";
      console.log(`[zmall-cam] B: loading WASM from ${MP_WASM_URL}`);
      const vision = await FilesetResolver.forVisionTasks(MP_WASM_URL);

      // C: create landmarker (GPU first, then CPU fallback)
      stage = "model";
      let landmarker;
      try {
        console.log("[zmall-cam] C: creating landmarker (GPU)…");
        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        console.log("[zmall-cam] C: GPU landmarker created OK");
      } catch (gpuErr) {
        console.warn("[zmall-cam] C: GPU failed, falling back to CPU", gpuErr);
        console.log("[zmall-cam] D: creating landmarker (CPU)…");
        landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numPoses: 1,
        });
        console.log("[zmall-cam] D: CPU landmarker created OK");
      }
      landmarkerRef.current = landmarker;

      // E: getUserMedia
      stage = "camera";
      console.log("[zmall-cam] E: requesting getUserMedia…");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width:  { ideal: 640 },
          height: { ideal: 480 },
        },
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) throw new Error("Video element not found");
      video.srcObject = stream;

      // F: video.play
      stage = "play";
      console.log("[zmall-cam] F: calling video.play()…");
      try {
        await video.play();
      } catch (playErr) {
        if (playErr instanceof DOMException && playErr.name === "AbortError") {
          return;
        }
        throw playErr;
      }

      // G: start loop
      stage = "loop";
      console.log("[zmall-cam] G: starting detection loop");
      setState("streaming");
      startDetectionLoop();
    } catch (e) {
      let msg: string;
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        msg = "Camera permission denied. Please allow camera access and try again.";
      } else if (e instanceof DOMException) {
        msg = `[${stage}] ${e.name}: ${e.message}`;
      } else if (e instanceof Error) {
        msg = `[${stage}] ${e.message}`;
      } else {
        msg = `[${stage}] Unknown error`;
      }

      if (stage === "wasm" || stage === "model") {
        msg = `Failed to load MediaPipe ${stage}. Check network/ad-blocker. ${msg}`;
      }

      console.error(`[zmall-cam] FAILED at stage="${stage}"`, e);
      setError(msg);
      setState("error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCapture() {
    const landmarks = getBestLandmarks(); // FIX (Bug 6): averaged, not single-frame
    if (!landmarks || landmarks.length < 33) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;

    const m        = deriveMeasurements(landmarks);
    const skinTone = skinEstimatorRef.current.getResult();

    setCaptured({
      ratios:     m.ratios,
      bodyShape:  m.bodyShape,
      confidence: m.confidence,
      skinTone,
    });
    setState("review");
  }

  function handleRetake() {
    setCaptured(null);
    setSaveError(null);
    skinEstimatorRef.current.reset();
    landmarkBufferRef.current = []; // FIX (Bug 6): clear buffer on retake
    stableStartRef.current = null;
    setAutoVisible(false);
    if (progressBarRef.current) {
      progressBarRef.current.style.transition = "none";
      progressBarRef.current.style.width = "0%";
    }
    autoCapturedRef.current = false;
    if (!landmarkerRef.current) return;
    setState("streaming");
    startDetectionLoop();
  }

  async function handleSave() {
    if (!captured) return;
    setState("saving");
    setSaveError(null);

    try {
      const res = await fetch("/api/profile/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pose_measurements:      captured.ratios,
          body_shape_class:       captured.bodyShape,
          measurement_confidence: captured.confidence,
          skin_tone:              captured.skinTone,
          no_image_saved:         true,
        }),
      });

      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setSaveError(data.error ?? data.message ?? "Failed to save");
        setState("review");
        return;
      }

      stopCamera();
      setState("done");
      router.push("/profile");
      router.refresh();
    } catch {
      setSaveError("Network error. Please try again.");
      setState("review");
    }
  }

  const confColor =
    confidence >= 0.7
      ? "bg-emerald-500"
      : confidence >= 0.4
        ? "bg-amber-500"
        : "bg-red-400";

  const confLabel =
    confidence >= 0.7 ? "Good" : confidence >= 0.4 ? "Fair" : "Low";

  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="flex flex-1 flex-col gap-4">
      {/* Camera viewport */}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[14px] border-2 border-sand bg-white">
        {/* Video + canvas are always mounted to avoid re-init */}
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          playsInline
          muted
          style={{
            transform: "scaleX(-1)",
            display: state === "idle" || state === "error" ? "none" : "block",
          }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            transform: "scaleX(-1)",
            display:
              state === "streaming" || state === "review" ? "block" : "none",
          }}
        />

        {/* Idle overlay */}
        {state === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center">
            <CameraIcon />
            <p className="text-sm font-medium text-navy">
              Camera preview will appear here
            </p>
            <p className="max-w-xs text-xs text-slate">
              Stand 2–3 metres from the camera in a well-lit area. Wear fitted
              clothing for best results.
            </p>
            <Button onClick={startCamera}>Enable Camera</Button>
          </div>
        )}

        {/* Loading overlay */}
        {state === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-copper border-t-transparent" />
            <p className="text-sm font-medium text-navy">
              Loading pose model…
            </p>
          </div>
        )}

        {/* Error overlay */}
        {state === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="max-w-xs break-words text-sm font-medium text-destructive">
              {error}
            </p>
            <Button variant="secondary" onClick={startCamera}>
              Try Again
            </Button>
            {isDev && (
              <Button variant="ghost" size="sm" onClick={testCameraOnly}>
                Test camera only (dev)
              </Button>
            )}
          </div>
        )}

        {/* Review / Saving overlay */}
        {(state === "review" || state === "saving") && captured && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/90 p-4">
            <ReviewCard
              data={captured}
              saveError={saveError}
              saving={state === "saving"}
              onSave={handleSave}
              onRetake={handleRetake}
            />
          </div>
        )}

        {/* Streaming: confidence bar + auto-capture progress */}
        {state === "streaming" && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="rounded-lg bg-white/90 px-3 py-2 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-navy">
                  Pose confidence: {confLabel}
                </span>
                <span className="text-slate">
                  {Math.round(confidence * 100)}%
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-sand">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${confColor}`}
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <div
                className="mt-2 overflow-hidden"
                style={{
                  maxHeight: autoVisible ? "40px" : "0px",
                  transition: "max-height 0.15s ease",
                  opacity: autoVisible ? 1 : 0,
                }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span ref={countdownTextRef} className="font-medium text-emerald-700">
                    Auto-capture in 5s
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-emerald-100">
                  <div
                    ref={progressBarRef}
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: "0%" }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {state === "streaming" && (
        <div className="flex gap-3">
          <Button
            variant="primary"
            className="flex-1"
            disabled={confidence < 0.3}
            onClick={handleCapture}
          >
            Capture
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              stopCamera();
              router.push("/profile");
            }}
          >
            Skip for now
          </Button>
        </div>
      )}

      {state === "idle" || state === "error" ? (
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => router.push("/profile")}>
            Skip for now
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Sub-components ---------- */

function ReviewCard(props: {
  data: CapturedData;
  saveError: string | null;
  saving: boolean;
  onSave: () => void;
  onRetake: () => void;
}) {
  const { data, saveError, saving, onSave, onRetake } = props;
  const shapeLabels: Record<string, string> = {
    athletic:          "Athletic",
    rectangle:         "Rectangle",
    triangle:          "Triangle",
    inverted_triangle: "Inverted Triangle",
    round:             "Round",
    other:             "Other",
  };

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="flex flex-col gap-4 pt-5">
        <h3 className="font-display text-lg font-semibold text-navy">
          Measurement Summary
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <StatBlock
            label="Body Shape"
            value={shapeLabels[data.bodyShape] ?? data.bodyShape}
          />
          <StatBlock
            label="Confidence"
            value={`${Math.round(data.confidence * 100)}%`}
          />
          <StatBlock
            label="Shoulder-to-Hip"
            value={data.ratios.shoulder_to_hip_ratio.toFixed(2)}
          />
          <StatBlock
            label="Torso Ratio"
            value={data.ratios.torso_ratio.toFixed(2)}
          />
        </div>

        {data.skinTone && (
          <div className="flex items-center gap-3">
            <div
              className="h-8 w-8 rounded-full border border-sand"
              style={{
                backgroundColor: `rgb(${data.skinTone.avg_rgb.join(",")})`,
              }}
            />
            <div>
              <p className="text-xs text-slate">Skin Tone</p>
              <p className="text-sm font-medium text-navy">
                {data.skinTone.tone_category.replace("_", " ")}
              </p>
            </div>
          </div>
        )}

        {saveError && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {saveError}
          </p>
        )}

        <div className="flex gap-3">
          <Button className="flex-1" onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : "Save & Continue"}
          </Button>
          <Button variant="ghost" onClick={onRetake} disabled={saving}>
            Retake
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatBlock(props: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-sand bg-ivory px-3 py-2">
      <p className="text-xs text-slate">{props.label}</p>
      <p className="text-sm font-semibold text-navy">{props.value}</p>
    </div>
  );
}

function CameraIcon() {
  return (
    <svg
      className="h-12 w-12 text-sand"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}
