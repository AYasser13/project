/**
 * Draws a skeleton overlay onto a 2D canvas from MediaPipe Pose landmarks.
 */

import type { Landmark } from "./measurements";

const CONNECTIONS: [number, number][] = [
  [11, 12],
  [11, 23],
  [12, 24],
  [23, 24],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
];

const DOT_INDICES = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number,
): void {
  ctx.clearRect(0, 0, width, height);

  for (const [i, j] of CONNECTIONS) {
    const a = landmarks[i]!;
    const b = landmarks[j]!;
    const vis = Math.min(a.visibility ?? 0, b.visibility ?? 0);
    ctx.strokeStyle = `rgba(184,107,61,${Math.max(0.3, vis).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  for (const idx of DOT_INDICES) {
    const lm = landmarks[idx]!;
    const vis = lm.visibility ?? 0;
    ctx.fillStyle = `rgba(184,107,61,${Math.max(0.4, vis).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lm.x * width, lm.y * height, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
