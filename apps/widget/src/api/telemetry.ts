/**
 * Store-scoped telemetry emitter — fires and forgets analytics events.
 * Posts to /api/events (impression, click, score, latency).
 * Degrades silently on failure. No secrets used.
 */

interface StoreEventPayload {
  event_type: "impression" | "click" | "score" | "latency";
  store_id: string;
  product_url: string;
  domain: string;
  product_id?: string | null;
  title?: string | null;
  brand?: string | null;
  category?: string | null;
  final_score?: number | null;
  fit_score?: number | null;
  risk_score?: number | null;
  match_score?: number | null;
  latency_ms?: number | null;
  metadata?: Record<string, unknown> | null;
}

export function emitStoreEvent(hubUrl: string, payload: StoreEventPayload): void {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/events`;
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
      keepalive: true,
    }).catch(() => {
      /* silent */
    });
  } catch {
    /* never crash host page */
  }
}

interface FeedbackPayload {
  store_id: string;
  product_url: string;
  domain: string;
  product_id?: string | null;
  title?: string | null;
  score_helpful?: boolean | null;
  fit_result?: "too_small" | "ok" | "too_large" | null;
  selected_size?: string | null;
  notes?: string | null;
}

export function emitFeedback(hubUrl: string, payload: FeedbackPayload): void {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/feedback`;
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
      keepalive: true,
    }).catch(() => {
      /* silent */
    });
  } catch {
    /* never crash host page */
  }
}
