/**
 * S6 — Product Page Detection
 *
 * Returns true if the current page looks like a product detail page (PDP).
 * Uses URL patterns, JSON-LD, and Open Graph signals.
 * Never throws.
 */

const PDP_PATH_PATTERNS = [
  /\/products?\//i,
  /\/p\//i,
  /\/item\//i,
  /\/dp\//i,
  /\/shop\/.+/i,
  /\/catalog\/.+\/.+/i,
  /\/collections?\/.+\/.+/i,
];

function hasProductUrl(): boolean {
  const path = window.location.pathname;
  return PDP_PATH_PATTERNS.some((re) => re.test(path));
}

function hasProductJsonLd(): boolean {
  try {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    for (const s of scripts) {
      const text = s.textContent;
      if (text && /"@type"\s*:\s*"Product"/i.test(text)){
        console.log("the product is here -> " ,true);
        return true;
      } 
    }
  } catch {
    /* best effort */
  }
  return false;
}

function hasProductOgType(): boolean {
  try {
    const meta = document.querySelector('meta[property="og:type"]');
    const val = meta?.getAttribute("content")?.toLowerCase();
    return val === "product" || val === "og:product";
  } catch {
    return false;
  }
}

function hasProductMeta(): boolean {
  try {
    return document.querySelector('meta[property="product:price:amount"]') !== null;
  } catch {
    return false;
  }
}

export function isProductPage(): boolean {
  try {
    if (hasProductJsonLd()) return true;
    if (hasProductOgType()) return true;
    if (hasProductMeta()) return true;
    if (hasProductUrl()) return true;
    return false;
  } catch {
    return false;
  }
}
