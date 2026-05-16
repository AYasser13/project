/**
 * S6 — Widget Controller
 *
 * Orchestrates the full widget lifecycle on a store product page:
 *   1. Mount Shadow DOM with loading state
 *   2. Call POST /api/score
 *   3. Render scores on success, or safe fallback on error
 *
 * Must never throw. Must never break the host page.
 */

import type { RawProductPayload, ScoreResponse } from "@zmall/shared";

import { createApiClient, type ScoreResult } from "./api/client";
import { createWidgetMount, type WidgetHandle } from "./renderer/mount";
import {
  buildWidgetHTML,
  buildLoadingHTML,
  buildErrorHTML,
  buildNoFingerprintHTML,
} from "./renderer/template";

////////
import { renderFeedback } from "./renderer/feedbackRenderer";

export interface WidgetConfig {
  storeId: string;
  publicKey: string;
  hubUrl: string;
  theme?: "auto" | "light" | "dark" | "brand";
  placement?: "pdp" | "cart";
  timeoutMs?: number;
}

export interface ProductData {
  productUrl: string;
  productId?: string | null;
  title?: string | null;
  brand?: string | null;
  price?: number | null;
  currency?: string | null;
  category?: string | null;
  colors?: string[] | null;
  availableSizes?: string[] | null;
  materialText?: string | null;
  descriptionText?: string | null;
  sizeChartRaw?: string | null;
  images?: string[] | null;
}

function toRawPayload(
  config: WidgetConfig,
  product: ProductData,
): RawProductPayload {
  return {
    store_id: config.storeId,
    domain: window.location.hostname,
    product_url: product.productUrl || window.location.href,
    product_id: product.productId ?? null,
    title: product.title ?? null,
    brand: product.brand ?? null,
    price: product.price ?? null,
    currency: product.currency ?? null,
    category: product.category ?? null,
    colors: product.colors ?? null,
    available_sizes: product.availableSizes ?? null,
    material_text: product.materialText ?? null,
    description_text: product.descriptionText ?? null,
    size_chart_raw: product.sizeChartRaw ?? null,
    images: product.images ?? null,
  };
}

function scoreResponseToWidgetData(res: ScoreResponse) {
  return {
    fitScore: res.fit_score,
    riskScore: res.risk_score,
    matchScore: res.match_score,
    finalScore: res.final_score,
    recommendedSize: res.recommended_size,
    sizeConfidence: res.size_confidence,
    explanations: res.explanations,
  };
}

function hasNoFingerprint(result: ScoreResult): boolean {
  if (!result.ok) return false;
  return (
    result.data.recommended_size === null &&
    result.data.size_confidence === 0 &&
    result.data.explanations.some((e) =>
      e.toLowerCase().includes("size fingerprint"),
    )
  );
}

export interface WidgetInstance {
  handle: WidgetHandle;
  result: ScoreResult | null;
}

/**
 * Initialize and run the widget inside a container element.
 *
 * 1. Mounts Shadow DOM immediately with a loading spinner.
 * 2. Fires POST /api/score.
 * 3. Re-renders with scores or a safe error fallback.
 *
 * Returns a WidgetInstance so the caller (or loader) can access
 * the handle for further updates or event binding.
 */
export async function runWidget(
  container: HTMLElement,
  config: WidgetConfig,
  product: ProductData,
): Promise<WidgetInstance> {
  const themeOverrides = resolveThemeOverrides(config.theme);

  const handle = createWidgetMount(
    container,
    buildLoadingHTML(),
    themeOverrides,
  );

  const instance: WidgetInstance = { handle, result: null };

  try {
    const client = createApiClient({
      baseUrl: config.hubUrl,
      timeoutMs: config.timeoutMs,
    });

    const payload = toRawPayload(config, product);
    const result = await client.fetchScore(payload);
    instance.result = result;

    if (result.ok) {
      if (hasNoFingerprint(result)) {
        handle.update(buildNoFingerprintHTML(config.hubUrl));
      }   else {
  handle.update(buildWidgetHTML(scoreResponseToWidgetData(result.data)));

  
}
    } else {
      handle.update(buildErrorHTML(result.error, config.hubUrl));
    }
  } catch {
    handle.update(
      buildErrorHTML("Something went wrong. Please try again later.", config.hubUrl),
    );
  }

  return instance;
}

function resolveThemeOverrides(
  theme?: string,
): Partial<Record<string, string>> | undefined {
  if (!theme || theme === "auto" || theme === "light") return undefined;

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
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const accent = meta.getAttribute("content");
      if (accent) {
        return { "--zm-accent": accent, "--zm-accent-hover": accent };
      }
    }
  }

  return undefined;
}
