/**
 * S4 — Product Data Normalization
 *
 * Converts a RawProductPayload into ProductFeatures.
 * Pure function, no DB, no scoring.
 */

import type {
  RawProductPayloadType,
  ProductFeaturesType,
  FitKeywordType,
  MaterialTagType,
} from "@zmall/shared";

const SIZE_ORDER = [
  "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl",
  "2xs", "3xs", "2xl", "3xl", "4xl", "5xl",
  "0", "2", "4", "6", "8", "10", "12", "14", "16", "18", "20",
  "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34",
  "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46",
];

function normalizeSize(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

function normalizeSizes(raw: string[] | null): string[] {
  if (!raw || raw.length === 0) return [];
  const cleaned = raw.map(normalizeSize).filter(Boolean);
  return cleaned.sort(
    (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
  );
}

function normalizeCategory(
  category: string | null,
  title: string | null,
): string | null {
  const text = [category, title].filter(Boolean).join(" ").toLowerCase();
  if (!text) return null;

  const cats: Record<string, string[]> = {
    tops: ["shirt", "blouse", "top", "tee", "t-shirt", "polo", "tank", "cami"],
    outerwear: ["jacket", "coat", "blazer", "parka", "hoodie", "cardigan", "sweater", "pullover"],
    bottoms: ["pant", "trouser", "jean", "chino", "short", "skirt", "legging"],
    dresses: ["dress", "gown", "romper", "jumpsuit"],
    footwear: ["shoe", "boot", "sneaker", "sandal", "heel", "loafer", "slipper"],
    accessories: ["hat", "belt", "bag", "scarf", "glove", "sock", "tie", "watch", "jewel"],
    underwear: ["underwear", "bra", "lingerie", "boxer", "brief"],
    activewear: ["sport", "athletic", "gym", "yoga", "running", "workout"],
  };

  for (const [cat, keywords] of Object.entries(cats)) {
    if (keywords.some((k) => text.includes(k))) return cat;
  }
  return category?.toLowerCase().trim() ?? null;
}

function normalizeColors(raw: string[] | null): string[] {
  if (!raw) return [];
  return raw.map((c) => c.trim().toLowerCase()).filter(Boolean);
}

const FIT_PATTERNS: [RegExp, FitKeywordType][] = [
  [/true.to.size/i, "true_to_size"],
  [/runs?\s*small/i, "runs_small"],
  [/runs?\s*large/i, "runs_large"],
  [/oversiz/i, "oversized"],
  [/slim\s*(fit)?/i, "slim"],
  [/relax/i, "relaxed"],
  [/regular\s*(fit)?/i, "regular"],
];

function extractFitKeywords(
  title: string | null,
  description: string | null,
  material: string | null,
): FitKeywordType[] {
  const text = [title, description, material].filter(Boolean).join(" ");
  if (!text) return [];
  const found = new Set<FitKeywordType>();
  for (const [re, kw] of FIT_PATTERNS) {
    if (re.test(text)) found.add(kw);
  }
  return [...found];
}

const MAT_PATTERNS: [RegExp, MaterialTagType][] = [
  [/cotton/i, "cotton"],
  [/denim/i, "denim"],
  [/wool/i, "wool"],
  [/poly(ester)?/i, "poly"],
  [/elastane|spandex|lycra/i, "elastane"],
  [/linen/i, "linen"],
  [/silk/i, "silk"],
  [/nylon|acrylic|rayon|viscose/i, "synthetic"],
  [/leather/i, "leather"],
  [/stretch/i, "stretch"],
];

function extractMaterialTags(
  material: string | null,
  description: string | null,
): MaterialTagType[] {
  const text = [material, description].filter(Boolean).join(" ");
  if (!text) return ["unknown"];
  const found = new Set<MaterialTagType>();
  for (const [re, tag] of MAT_PATTERNS) {
    if (re.test(text)) found.add(tag);
  }
  if (found.size === 0) found.add("unknown");
  if (!found.has("stretch") && !found.has("elastane")) {
    found.add("non_stretch");
  }
  return [...found];
}

export function normalizeProduct(
  raw: RawProductPayloadType,
): ProductFeaturesType {
  return {
    normalized_category: normalizeCategory(raw.category, raw.title),
    normalized_colors: normalizeColors(raw.colors),
    normalized_sizes: normalizeSizes(raw.available_sizes),
    fit_keywords: extractFitKeywords(
      raw.title,
      raw.description_text,
      raw.material_text,
    ),
    material_tags: extractMaterialTags(raw.material_text, raw.description_text),
    has_size_chart: raw.size_chart_raw != null && raw.size_chart_raw.length > 0,
  };
}
