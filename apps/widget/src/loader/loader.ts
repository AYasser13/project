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

import { fetchScore } from "../api/score";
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
  console.log(storeId)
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

function renderResult(
  handle: WidgetHandle,
  score: ScoreResponse | null,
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
    handle.update(buildWidgetHTML(data, ctaHref));
  } else {
    handle.update(buildWidgetHTML(data));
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
  const score = await fetchScore(config.hubUrl, payload);
  renderResult(handle, score, config.hubUrl);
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
