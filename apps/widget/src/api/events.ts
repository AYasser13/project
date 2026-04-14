/**
 * Widget event emitter — fires and forgets user behavior events.
 * Degrades silently on failure. No secrets used.
 */

interface EventPayload {
  event_type: string;
  product_url: string;
  domain: string;
  store_id?: string | null;
  product_id?: string | null;
  title?: string | null;
  brand?: string | null;
  price?: number | null;
  currency?: string | null;
  category?: string | null;
  metadata?: Record<string, unknown> | null;
}

export function emitEvent(hubUrl: string, payload: EventPayload): void {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/profile/events`;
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
    /* never crash the host page */
  }
}
