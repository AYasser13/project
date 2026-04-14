/**
 * Widget saved-item API — check / save / unsave items.
 * Degrades to null/false on failure. No secrets used.
 */

const TIMEOUT_MS = 2_000;

interface SavePayload {
  product_url: string;
  domain: string;
  store_id?: string | null;
  product_id?: string | null;
  title?: string | null;
  brand?: string | null;
  price?: number | null;
  currency?: string | null;
  image_url?: string | null;
  category?: string | null;
}

export async function checkSaved(
  hubUrl: string,
  productUrl: string,
): Promise<boolean> {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/profile/saved?check=${encodeURIComponent(productUrl)}`;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);

    const res = await fetch(url, {
      credentials: "include",
      signal: ac.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return false;
    const data = (await res.json()) as { saved?: boolean };
    return data.saved === true;
  } catch {
    return false;
  }
}

export async function saveItem(
  hubUrl: string,
  payload: SavePayload,
): Promise<boolean> {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/profile/saved`;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
      signal: ac.signal,
    });
    clearTimeout(timer);

    return res.ok;
  } catch {
    return false;
  }
}

export async function unsaveItem(
  hubUrl: string,
  productUrl: string,
): Promise<boolean> {
  try {
    const url = `${hubUrl.replace(/\/+$/, "")}/api/profile/saved`;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);

    const res = await fetch(url, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_url: productUrl }),
      credentials: "include",
      signal: ac.signal,
    });
    clearTimeout(timer);

    return res.ok;
  } catch {
    return false;
  }
}
