/**
 * S6 — Product Data Extractor
 *
 * Best-effort extraction from the store product page DOM.
 * Strategy: JSON-LD Product → Open Graph → common DOM selectors → minimal fallback.
 * Never throws. Always returns a valid RawProductPayload.
 */

import type { RawProductPayload } from "@zmall/shared";

/* eslint-disable @typescript-eslint/no-explicit-any */

// ---------------------------------------------------------------------------
// JSON-LD extraction
// ---------------------------------------------------------------------------

interface JsonLdProduct {
  "@type"?: string;
  name?: string;
  brand?: any;
  description?: string;
  category?: string;
  color?: string | string[];
  material?: string;
  image?: string | string[];
  offers?: any;
  hasVariant?: any[];
  sku?: string;
  productID?: string;
}

function findProductJsonLd(): JsonLdProduct | null {
  try {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    for (const s of scripts) {
      const raw = s.textContent;
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const node = findProductNode(parsed);
      if (node) return node as JsonLdProduct;
    }
  } catch {
    /* best effort */
  }
  return null;
}


function findProductNode(obj: any): any | null {
  if (!obj || typeof obj !== "object") return null;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findProductNode(item);
      if (found) return found;
    }
    return null;
  }
  if (
    obj["@type"] === "Product" ||
    obj["@type"] === "IndividualProduct" ||
    (Array.isArray(obj["@type"]) && obj["@type"].includes("Product"))
  ) {
    return obj;
  }
  if (obj["@graph"] && Array.isArray(obj["@graph"])) {
    return findProductNode(obj["@graph"]);
  }
  return null;
}
// we not use it for now but we may use it later to extract more data from the dom if the json ld is not enough
function extractFromJsonLd(jld: JsonLdProduct): Partial<RawProductPayload> {
  const out: Partial<RawProductPayload> = {};

  out.title = typeof jld.name === "string" ? jld.name : null;
  out.product_id = jld.productID ?? jld.sku ?? null;
  out.description_text =
    typeof jld.description === "string" ? jld.description : null;
  out.category = typeof jld.category === "string" ? jld.category : null;
  out.material_text = typeof jld.material === "string" ? jld.material : null;

  if (typeof jld.brand === "string") out.brand = jld.brand;
  else if (jld.brand?.name) out.brand = String(jld.brand.name);

  // Colors
  if (jld.color) {
    out.colors = Array.isArray(jld.color)
      ? jld.color.map(String)
      : [String(jld.color)];
  }

  // Images
  if (jld.image) {
    out.images = Array.isArray(jld.image)
      ? jld.image.map(String)
      : [String(jld.image)];
  }

  // Price + currency + sizes from offers
  const offers = normalizeOffers(jld.offers, jld.hasVariant);
  if (offers.length > 0) {
    const first = offers[0]!;
    out.price = parseFloat(first.price) || null;
    out.currency = first.priceCurrency ?? null;

    const sizes = offers
      .map((o: any) => o.size ?? o.name)
      .filter((s: any) => typeof s === "string" && s.length > 0 && s.length < 10);
    if (sizes.length > 0) out.available_sizes = sizes;
  }

  return out;
}

function normalizeOffers(offers: any, variants: any[] | undefined): any[] {
  const list: any[] = [];
  if (Array.isArray(offers)) {
    list.push(...offers);
  } else if (offers && typeof offers === "object") {
    list.push(offers);
  }
  if (Array.isArray(variants)) {
    for (const v of variants) {
      if (v.offers) {
        const sub = normalizeOffers(v.offers, undefined);
        for (const s of sub) {
          if (v.size || v.name) s.size = s.size ?? v.size ?? v.name;
          list.push(s);
        }
      }
    }
  }
  return list;
}

// ---------------------------------------------------------------------------
// DOM / meta fallback extraction
// ---------------------------------------------------------------------------

function q(sel: string): string | null {
  try {
    return document.querySelector(sel)?.textContent?.trim() || null;
  } catch {
    return null;
  }
}

function qAttr(sel: string, attr: string): string | null {
  try {
    return document.querySelector(sel)?.getAttribute(attr)?.trim() || null;
  } catch {
    return null;
  }
}

function qAll(sel: string): string[] {
  try {
    return Array.from(document.querySelectorAll(sel))
      .map((el) => el.textContent?.trim() ?? "")
      .filter(Boolean);
  } catch {
    return [];
  }
}
// we not use it for now but we may use it later to extract more data from the dom if the json ld is not enough
function extractFromDom(): Partial<RawProductPayload> {
  const out: Partial<RawProductPayload> = {};

  // Title
  out.title =
    qAttr('meta[property="og:title"]', "content") ??
    q("[data-product-title]") ??
    q("h1") ??
    null;

  // Brand
  out.brand =
    qAttr('meta[property="og:site_name"]', "content") ??
    q("[data-product-brand]") ??
    q(".product-brand") ??
    null;

  // Price
  const priceStr =
    qAttr('meta[property="product:price:amount"]', "content") ??
    qAttr("[data-price]", "data-price") ??
    q(".price .amount, .price-value, [data-product-price]");
  if (priceStr) {
    const num = parseFloat(priceStr.replace(/[^0-9.]/g, ""));
    if (!isNaN(num)) out.price = num;
  }

  // Currency
  out.currency =
    qAttr('meta[property="product:price:currency"]', "content") ?? null;

  // Category
  out.category =
    qAttr('meta[property="product:category"]', "content") ?? null;

  // Sizes
  const sizes = extractSizes();
  if (sizes.length > 0) out.available_sizes = sizes;

  // Colors
  const colors = extractColors();
  if (colors.length > 0) out.colors = colors;

  // Description
  out.description_text =
    qAttr('meta[name="description"]', "content") ??
    q("[data-product-description]") ??
    null;

  // Images
  const ogImage = qAttr('meta[property="og:image"]', "content");
  if (ogImage) out.images = [ogImage];

  return out;
}

function extractSizes(): string[] {
  // <select> with size in name
  const selectOpts = qAll(
    'select[name*="size" i] option, select[name*="Size" i] option',
  );
  const opts = selectOpts.filter(
    (v) => v.length < 10 && !/select|choose/i.test(v),
  );
  if (opts.length > 0) return opts;

  // Buttons / swatches
  const btns = Array.from(
    document.querySelectorAll(
      '[data-option-name*="size" i] [data-value], .size-option, [data-size], button[aria-label*="size" i]',
    ),
  );
  const vals = btns
    .map(
      (el) =>
        el.getAttribute("data-value") ??
        el.getAttribute("data-size") ??
        el.textContent?.trim() ??
        "",
    )
    .filter((v) => v.length > 0 && v.length < 10);
  if (vals.length > 0) return vals;

  return [];
}

function extractColors(): string[] {
  const swatches = Array.from(
    document.querySelectorAll(
      '[data-option-name*="color" i] [data-value], .color-swatch[data-color], [data-color-name]',
    ),
  );
  return swatches
    .map(
      (el) =>
        el.getAttribute("data-value") ??
        el.getAttribute("data-color") ??
        el.getAttribute("data-color-name") ??
        el.getAttribute("aria-label") ??
        "",
    )
    .filter((v) => v.length > 0 && v.length < 30);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function extractProduct(storeId: string): RawProductPayload {
  const base: RawProductPayload = {
    store_id: storeId,
    domain: window.location.hostname,
    product_url: window.location.href,
    product_id: null,
    title: null,
    brand: null,
    price: null,
    currency: null,
    category: null,
    colors: null,
    available_sizes: null,
    material_text: null,
    description_text: null,
    size_chart_raw: null,
    images: null,
  };

  try {
    // JSON-LD first (highest quality)
    const jld = findProductJsonLd();
    if (jld) {
      // Object.assign(base, filterNulls(extractFromJsonLd(jld)));
      Object.assign(base, filterNulls(jld));
    }
    console.log("after json ld extraction -> ", base);
    // DOM fallback fills anything JSON-LD missed
    // const dom = extractFromDom();
    // for (const [key, value] of Object.entries(dom)) {
    //   const k = key as keyof RawProductPayload;
    //   if (value != null && base[k] == null) {
    //     (base as any)[k] = value;
    //   }
    // }
  } catch {
    /* return minimal payload */
  }

  return base;
}

function filterNulls(
  obj: Partial<RawProductPayload>,
): Partial<RawProductPayload> {
  const out: Partial<RawProductPayload> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v != null) (out as any)[k] = v;
  }
  return out;
}
