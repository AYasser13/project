/**
 * S6 — Widget Loader (self-bootstrapping entry point)
 *
 * This is the code that runs when the store's <script> snippet executes.
 * It reads data-* attributes, detects whether the page is a PDP,
 * extracts product data, calls /api/score, and renders the widget
 * inside a Shadow DOM container.
 *
 * Hard rules:
 *   - Never throw uncaught errors (entire runtime wrapped in try/catch)
 *   - Never modify host page styles
 *   - No secrets — only store_id + public_key
 *   - Total flow must target <= 2 s
 */

import type { ScoreResponse } from "@zmall/shared";

import { emitEvent } from "../api/events";
import { checkSaved, saveItem, unsaveItem } from "../api/saved";
import { fetchScore } from "../api/score";
import { emitStoreEvent, emitFeedback } from "../api/telemetry";
import { extractProduct } from "../extractors/product";
import { createWidgetMount, type WidgetHandle } from "../renderer/mount";
import {
  buildLoadingHTML,
  buildWidgetHTML,
  buildErrorHTML,
  buildNoFingerprintHTML,
} from "../renderer/template";
import { isProductPage } from "./detect";

// ---------------------------------------------------------------------------
// Script-tag attribute reader
// ---------------------------------------------------------------------------

interface SnippetConfig {
  storeId: string;
  publicKey: string;
  hubUrl: string;
  theme: string;
  placement: string;
}

function readConfig(): SnippetConfig | null {
  const script =
    document.querySelector<HTMLScriptElement>("script[data-store-id]") ??
    document.currentScript as HTMLScriptElement | null;

  if (!script) return null;

  const storeId = script.getAttribute("data-store-id");
  const publicKey = script.getAttribute("data-public-key");

  if (!storeId || !publicKey) return null;

  const hubUrl =
    script.getAttribute("data-hub-url") ??
    deriveHubUrl(script.getAttribute("src"));

  return {
    storeId,
    publicKey,
    hubUrl,
    theme: script.getAttribute("data-theme") ?? "auto",
    placement: script.getAttribute("data-placement") ?? "pdp",
  };
}

function deriveHubUrl(src: string | null): string {
  if (!src) return window.location.origin;
  try {
    const url = new URL(src, window.location.href);
    return url.origin;
  } catch {
    return window.location.origin;
  }
}

// ---------------------------------------------------------------------------
// Theme overrides (same logic as controller.ts, kept local to avoid coupling)
// ---------------------------------------------------------------------------

function resolveTheme(
  theme: string,
): Partial<Record<string, string>> | undefined {
  if (theme === "dark") {
    return {
      "--zm-bg": "#1E1E2E",
      "--zm-surface": "#2A2A3C",
      "--zm-text": "#E4E4E7",
      "--zm-muted": "#A1A1AA",
      "--zm-border": "#3F3F50",
      "--zm-shadow": "0 2px 6px 0 rgba(0,0,0,0.3)",
    };
  }
  if (theme === "brand") {
    try {
      const meta = document.querySelector('meta[name="theme-color"]');
      const accent = meta?.getAttribute("content");
      if (accent) return { "--zm-accent": accent, "--zm-accent-hover": accent };
    } catch {
      /* ignore */
    }
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Container creation — insert near the script tag or find a product area
// ---------------------------------------------------------------------------

const CONTAINER_ID = "zmall-widget-root";

function getOrCreateContainer(script: Element | null): HTMLElement {
  const existing = document.getElementById(CONTAINER_ID);
  if (existing) return existing;

  const el = document.createElement("div");
  el.id = CONTAINER_ID;
  el.style.cssText =
    "max-width:380px;margin:16px 0;font-size:0;line-height:0;";

  const target = findInsertionPoint(script);
  if (target && target.parentNode) {
    target.parentNode.insertBefore(el, target.nextSibling);
  } else {
    document.body.appendChild(el);
  }

  return el;
}

function findInsertionPoint(script: Element | null): Element | null {
  try {
    const cartForm = document.querySelector(
      'form[action*="cart"], [data-product-form], .product-form',
    );
    if (cartForm) return cartForm;

    const productInfo = document.querySelector(
      "[data-product-info], .product-info, .product-details, .product__info, .product-single__meta",
    );
    if (productInfo) return productInfo;

    if (script?.parentElement && script.parentElement !== document.head) {
      return script;
    }

    const main = document.querySelector("main");
    if (main) return main;
  } catch {
    /* fallback */
  }
  return null;
}

// ---------------------------------------------------------------------------
// Score → template decision
// ---------------------------------------------------------------------------

interface ScoreWithPlan extends ScoreResponse {
  store_plan?: string;
}

function renderResult(
  handle: WidgetHandle,
  score: ScoreWithPlan | null,
  hubUrl: string,
): void {
  if (!score) {
    handle.update(
      buildErrorHTML("Unable to analyze \u2014 limited data available.", hubUrl),
    );
    return;
  }

  const noFingerprint =
    score.recommended_size === null &&
    score.size_confidence === 0 &&
    score.explanations.some((e) =>
      e.toLowerCase().includes("size fingerprint"),
    );

  if (noFingerprint) {
    handle.update(buildNoFingerprintHTML(hubUrl));
    return;
  }

  const showBranding = score.store_plan !== "PRO";

  const highRiskNoSize =
    score.recommended_size === null && score.risk_score >= 60;

  const data = {
    fitScore: score.fit_score,
    riskScore: score.risk_score,
    matchScore: score.match_score,
    finalScore: score.final_score,
    recommendedSize: score.recommended_size,
    sizeConfidence: score.size_confidence,
    explanations: score.explanations,
  };

  if (highRiskNoSize) {
    const redirect = encodeURIComponent(window.location.href);
    const ctaHref = `${hubUrl}/auth/login?redirect=${redirect}`;
    handle.update(buildWidgetHTML(data, ctaHref, showBranding));
  } else {
    handle.update(buildWidgetHTML(data, undefined, showBranding));
  }
}

// ---------------------------------------------------------------------------
// Main entry — called automatically on script load
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const config = readConfig();
  if (!config) return;

  if (!isProductPage()) return;

  const script = document.querySelector<HTMLScriptElement>(
    "script[data-store-id]",
  );
  const container = getOrCreateContainer(script);

  if (container.shadowRoot) return;

  const handle = createWidgetMount(
    container,
    buildLoadingHTML(),
    resolveTheme(config.theme),
  );

  const payload = extractProduct(config.storeId);
  console.log("the payload we want to send to the hub -> ", payload);
  emitEvent(config.hubUrl, {
    event_type: "view",
    product_url: payload.product_url,
    domain: payload.domain,
    store_id: payload.store_id,
    product_id: payload.product_id,
    title: payload.title,
    brand: payload.brand,
    price: payload.price,
    currency: payload.currency,
    category: payload.category,
  });

  emitStoreEvent(config.hubUrl, {
    event_type: "impression",
    store_id: config.storeId,
    product_url: payload.product_url,
    domain: payload.domain,
    product_id: payload.product_id,
    title: payload.title,
    brand: payload.brand,
    category: payload.category,
  });

  const t0 = Date.now();
  const score = (await fetchScore(config.hubUrl, payload)) as ScoreWithPlan | null;
  const latencyMs = Date.now() - t0;

  emitStoreEvent(config.hubUrl, {
    event_type: "latency",
    store_id: config.storeId,
    product_url: payload.product_url,
    domain: payload.domain,
    latency_ms: latencyMs,
  });

  if (score) {
    emitStoreEvent(config.hubUrl, {
      event_type: "score",
      store_id: config.storeId,
      product_url: payload.product_url,
      domain: payload.domain,
      product_id: payload.product_id,
      title: payload.title,
      brand: payload.brand,
      category: payload.category,
      final_score: score.final_score,
      fit_score: score.fit_score,
      risk_score: score.risk_score,
      match_score: score.match_score,
    });
  }

  renderResult(handle, score, config.hubUrl);

  wireSaveButton(handle, config.hubUrl, payload);

  wireClickTracking(handle, config.hubUrl, payload);

  wireFeedbackButton(handle, config.hubUrl, config.storeId, payload);
}

function wireSaveButton(
  handle: WidgetHandle,
  hubUrl: string,
  payload: { product_url: string; domain: string; store_id: string; product_id: string | null; title: string | null; brand: string | null; price: number | null; currency: string | null; category: string | null; images: string[] | null },
): void {
  try {
    const shadow = handle.shadow;
    const btn = shadow.querySelector<HTMLButtonElement>("[data-zm-action='save']");
    if (!btn) return;

    void checkSaved(hubUrl, payload.product_url).then((saved) => {
      if (saved) {
        btn.setAttribute("data-zm-saved", "true");
        btn.textContent = "\u2665 Saved";
      }
    });

    btn.addEventListener("click", () => {
      const isSaved = btn.getAttribute("data-zm-saved") === "true";

      if (isSaved) {
        btn.setAttribute("data-zm-saved", "false");
        btn.textContent = "\u2661 Save";
        void unsaveItem(hubUrl, payload.product_url);
        emitEvent(hubUrl, {
          event_type: "unsave",
          product_url: payload.product_url,
          domain: payload.domain,
          store_id: payload.store_id,
        });
      } else {
        btn.setAttribute("data-zm-saved", "true");
        btn.textContent = "\u2665 Saved";
        void saveItem(hubUrl, {
          product_url: payload.product_url,
          domain: payload.domain,
          store_id: payload.store_id,
          product_id: payload.product_id,
          title: payload.title,
          brand: payload.brand,
          price: payload.price,
          currency: payload.currency,
          image_url: payload.images?.[0] ?? null,
          category: payload.category,
        });
        emitEvent(hubUrl, {
          event_type: "save",
          product_url: payload.product_url,
          domain: payload.domain,
          store_id: payload.store_id,
        });
      }
    });
  } catch {
    /* silent */
  }
}

function wireClickTracking(
  handle: WidgetHandle,
  hubUrl: string,
  payload: { product_url: string; domain: string; store_id: string },
): void {
  try {
    const shadow = handle.shadow;
    shadow.addEventListener("click", () => {
      emitEvent(hubUrl, {
        event_type: "click",
        product_url: payload.product_url,
        domain: payload.domain,
        store_id: payload.store_id,
      });
      emitStoreEvent(hubUrl, {
        event_type: "click",
        store_id: payload.store_id,
        product_url: payload.product_url,
        domain: payload.domain,
      });
    }, { once: true });
  } catch {
    /* silent */
  }
}
///////////////////////
function wireFeedbackButton(
  handle: WidgetHandle,
  hubUrl: string,
  storeId: string,
  payload: { product_url: string; domain: string; product_id: string | null; title: string | null },
): void {
  try {
    const shadow = handle.shadow;
    const btn = shadow.querySelector<HTMLButtonElement>("[data-zm-action='feedback']");
    if (!btn) return;

    // check if we just returned from login with a token
    const urlParams = new URLSearchParams(window.location.search);
    const feedbackToken = urlParams.get('zm_feedback_token');

    if (feedbackToken) {
      // came back from login — open form automatically
      btn.style.display = 'none';
      const feedbackEl = document.createElement('div');
      shadow.appendChild(feedbackEl);

      // clean token from URL without reload
      urlParams.delete('zm_feedback_token');
      const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '') + window.location.hash;
      window.history.replaceState({}, '', newUrl);

      import('../renderer/feedbackRenderer').then(({ renderFeedback }) => {
        renderFeedback({
          container:   feedbackEl,
          widgetId:    storeId,
          itemId:      payload.product_id ?? undefined,
          hubUrl:      hubUrl,
          feedbackToken: feedbackToken,
          onSubmitted: () => console.log('[widget] feedback submitted'),
          onError:     (err) => console.error('[widget] feedback error:', err),
        });
      });
      return;
    }

    btn.addEventListener("click", () => {
      // not logged in — redirect to login with return URL
      const returnUrl = encodeURIComponent(window.location.href);
      window.location.href = `${hubUrl}/auth/login?redirect=${returnUrl}`;
    });
  } catch {
    /* silent */
  }
}
// Wrap everything — widget must never crash the store page
try {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      main().catch(() => {
        /* silent */
      });
    });
  } else {
    main().catch(() => {
      /* silent */
    });
  }
} catch {
  /* silent — never crash host page */
}
