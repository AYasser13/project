/**
 * S6 — Focused score fetcher for the widget loader.
 *
 * POST /api/score with a hard 2 s timeout.
 * Returns ScoreResponse on success, null on ANY failure.
 * No secrets — only store_id + public_key in the payload.
 */

import type { RawProductPayload, ScoreResponse } from "@zmall/shared";

const TIMEOUT_MS = 2_000;

export async function fetchScore(
  hubUrl: string,
  payload: RawProductPayload,
): Promise<ScoreResponse | null> {
  const url = `${hubUrl.replace(/\/+$/, "")}/api/score`;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ac.signal,
      credentials: "include",
    });

    clearTimeout(timer);
    if (!res.ok) return null;
    return (await res.json()) as ScoreResponse;
  } catch {
    clearTimeout(timer);
    return null;
  }
}
