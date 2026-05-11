/**
 * Estimates coarse skin tone from the forehead region of a live video frame.
 * Privacy: a temporary offscreen canvas is used and immediately discarded.
 * Only derived RGB averages and a category string are returned.
 */

import type { Landmark } from "./measurements";

export interface SkinToneResult {
  avg_rgb: [number, number, number];
  tone_category: string;
}

const MIN_VALID_PIXELS = 20;
const BRIGHTNESS_LO = 40;
const BRIGHTNESS_HI = 220;

/**
 * Sample the forehead region for a single frame.
 * Returns a filtered average RGB or null if the sample is unusable.
 */
function sampleForehead(
  video: HTMLVideoElement,
  landmarks: Landmark[],
): [number, number, number] | null {
  const nose = landmarks[0];
  const lEar = landmarks[7];
  const rEar = landmarks[8];
  if (!nose || !lEar || !rEar) return null;

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (vw === 0 || vh === 0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = vw;
  canvas.height = vh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0);

  const faceWidth = Math.abs(lEar.x - rEar.x) * vw;
  const faceHeight = faceWidth * 1.3;
  const sampleSize = Math.max(8, Math.round(faceWidth * 0.2));

  const centerX = Math.round(nose.x * vw);
  const centerY = Math.round(nose.y * vh - faceHeight * 0.15);

  const startX = Math.max(0, centerX - Math.floor(sampleSize / 2));
  const startY = Math.max(0, centerY - Math.floor(sampleSize / 2));
  const w = Math.min(sampleSize, vw - startX);
  const h = Math.min(sampleSize, vh - startY);
  if (w <= 0 || h <= 0) return null;

  const imageData = ctx.getImageData(startX, startY, w, h);

  ctx.clearRect(0, 0, vw, vh);
  canvas.width = 0;
  canvas.height = 0;

  const px = imageData.data;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let valid = 0;

  for (let i = 0; i < px.length; i += 4) {
    const r = px[i]!;
    const g = px[i + 1]!;
    const b = px[i + 2]!;
    const brightness = (r + g + b) / 3;
    if (brightness < BRIGHTNESS_LO || brightness > BRIGHTNESS_HI) continue;
    rSum += r;
    gSum += g;
    bSum += b;
    valid++;
  }

  if (valid < MIN_VALID_PIXELS) return null;

  return [
    Math.round(rSum / valid),
    Math.round(gSum / valid),
    Math.round(bSum / valid),
  ];
}

function classify(avg: [number, number, number]): string {
  const [r, g, b] = avg;

  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const total = r + g + b;
  const warmth = total > 0 ? (r - b) / total : 0;

  let brightness: string;
  if (luminance > 170) brightness = "light";
  else if (luminance >= 110) brightness = "medium";
  else brightness = "dark";

  let temp: string;
  if (warmth > 0.02) temp = "warm";
  else if (warmth < -0.02) temp = "cool";
  else temp = "neutral";

  if (process.env.NODE_ENV !== "production") {
    console.log("[zmall-skin]", {
      avg_rgb: avg,
      luminance: Math.round(luminance),
      warmth: warmth.toFixed(4),
      brightness,
      temp,
    });
  }

  return `${brightness}_${temp}`;
}

// ---------------------------------------------------------------------------
// Rolling-buffer estimator (called per-frame during streaming)
// ---------------------------------------------------------------------------

export interface SkinToneEstimator {
  sample: (video: HTMLVideoElement, landmarks: Landmark[]) => void;
  getResult: () => SkinToneResult | null;
  reset: () => void;
}

export function createSkinToneEstimator(bufferSize = 5): SkinToneEstimator {
  const buffer: [number, number, number][] = [];

  function sample(video: HTMLVideoElement, landmarks: Landmark[]): void {
    const rgb = sampleForehead(video, landmarks);
    if (!rgb) return;
    buffer.push(rgb);
    if (buffer.length > bufferSize) buffer.shift();
  }

  function getResult(): SkinToneResult | null {
    if (buffer.length === 0) return null;

    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    for (const [r, g, b] of buffer) {
      rSum += r;
      gSum += g;
      bSum += b;
    }
    const avg: [number, number, number] = [
      Math.round(rSum / buffer.length),
      Math.round(gSum / buffer.length),
      Math.round(bSum / buffer.length),
    ];

    if (process.env.NODE_ENV !== "production") {
      console.log("[zmall-skin] buffer", {
        frames: buffer.length,
        valid_pixels_info: "per-frame filtered",
      });
    }

    return { avg_rgb: avg, tone_category: classify(avg) };
  }

  function reset(): void {
    buffer.length = 0;
  }

  return { sample, getResult, reset };
}

// ---------------------------------------------------------------------------
// Legacy single-shot (kept for backwards compat / simpler callers)
// ---------------------------------------------------------------------------

export function estimateSkinTone(
  video: HTMLVideoElement,
  landmarks: Landmark[],
): SkinToneResult | null {
  try {
    const rgb = sampleForehead(video, landmarks);
    if (!rgb) return null;
    return { avg_rgb: rgb, tone_category: classify(rgb) };
  } catch {
    return null;
  }
}
