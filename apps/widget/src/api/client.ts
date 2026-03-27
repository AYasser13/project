/**
 * S6 — Widget API Client
 *
 * Calls POST /api/score on the Z-Mall Hub.
 * Uses only store_id + public_key (public-safe, no secrets).
 * Never throws — always returns a result or a safe fallback.
 */

import type { RawProductPayload, ScoreResponse } from "@zmall/shared";

export interface ScoreSuccess {
  ok: true;
  data: ScoreResponse;
}

export interface ScoreError {
  ok: false;
  error: string;
}

export type ScoreResult = ScoreSuccess | ScoreError;

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 8_000;

export function createApiClient(config: ApiClientConfig) {
  const { baseUrl, timeoutMs = DEFAULT_TIMEOUT_MS } = config;
  const scoreUrl = `${baseUrl.replace(/\/+$/, "")}/api/score`;

  async function fetchScore(
    payload: RawProductPayload,
  ): Promise<ScoreResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(scoreUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
        credentials: "include",
      });

      clearTimeout(timer);

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg =
          (body as { error?: string } | null)?.error ??
          `API error ${res.status}`;
        return { ok: false, error: msg };
      }

      const data = (await res.json()) as ScoreResponse;
      return { ok: true, data };
    } catch (err: unknown) {
      clearTimeout(timer);

      if (err instanceof DOMException && err.name === "AbortError") {
        return { ok: false, error: "Request timed out" };
      }

      const msg =
        err instanceof Error ? err.message : "Unknown network error";
      return { ok: false, error: msg };
    }
  }

  return { fetchScore };
}

export type ApiClient = ReturnType<typeof createApiClient>;
