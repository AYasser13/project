import { z } from "zod/v4";

// 7.1 — Score request (from widget to /api/score)

export const RawProductPayload = z.object({
  store_id: z.string().min(1),
  domain: z.string().min(1),
  product_url: z.string().min(1),
  product_id: z.string().nullable(),
  title: z.string().nullable(),
  brand: z.string().nullable(),
  price: z.number().nullable(),
  currency: z.string().nullable(),
  category: z.string().nullable(),
  colors: z.array(z.string()).nullable(),
  available_sizes: z.array(z.string()).nullable(),
  material_text: z.string().nullable(),
  description_text: z.string().nullable(),
  size_chart_raw: z.string().nullable(),
  images: z.array(z.string()).nullable(),
  token : z.string(),
});
export type RawProductPayload = z.infer<typeof RawProductPayload>;

// 7.2 — Normalized product features (S4 output, internal but typed)

export const FitKeyword = z.enum([
  "true_to_size",
  "runs_small",
  "runs_large",
  "oversized",
  "slim",
  "regular",
  "relaxed",
]);
export type FitKeyword = z.infer<typeof FitKeyword>;

export const MaterialTag = z.enum([
  "stretch",
  "non_stretch",
  "cotton",
  "denim",
  "wool",
  "poly",
  "elastane",
  "linen",
  "silk",
  "synthetic",
  "leather",
  "unknown",
]);
export type MaterialTag = z.infer<typeof MaterialTag>;

export const ProductFeatures = z.object({
  normalized_category: z.string().nullable(),
  normalized_colors: z.array(z.string()),
  normalized_sizes: z.array(z.string()),
  fit_keywords: z.array(FitKeyword),
  material_tags: z.array(MaterialTag),
  has_size_chart: z.boolean(),
});
export type ProductFeatures = z.infer<typeof ProductFeatures>;

// 7.3 — Score response (to widget)

export const ScoreResponse = z.object({
  fit_score: z.number().min(0).max(100),
  risk_score: z.number().min(0).max(100),
  match_score: z.number().min(0).max(100),
  final_score: z.number().min(0).max(100),
  recommended_size: z.string().nullable(),
  size_confidence: z.number().min(0).max(100),
  explanations: z.array(z.string()),
  response_time_ms: z.number(),
});
export type ScoreResponse = z.infer<typeof ScoreResponse>;
