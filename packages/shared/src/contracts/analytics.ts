import { z } from "zod/v4";

// --- Store event types ---

export const StoreEventType = z.enum([
  "impression",
  "click",
  "score",
  "latency",
]);
export type StoreEventType = z.infer<typeof StoreEventType>;

// --- POST /api/events ---

export const StoreEventRequest = z.object({
  event_type: StoreEventType,
  store_id: z.string().min(1),
  product_url: z.string().min(1),
  domain: z.string().min(1),
  product_id: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  final_score: z.number().int().min(0).max(100).nullable().optional(),
  fit_score: z.number().int().min(0).max(100).nullable().optional(),
  risk_score: z.number().int().min(0).max(100).nullable().optional(),
  match_score: z.number().int().min(0).max(100).nullable().optional(),
  latency_ms: z.number().int().min(0).nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});
export type StoreEventRequest = z.infer<typeof StoreEventRequest>;

// --- POST /api/feedback ---

export const StoreFeedbackRequest = z.object({
  store_id: z.string().min(1),
  product_url: z.string().min(1),
  domain: z.string().min(1),
  product_id: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  score_helpful: z.boolean().nullable().optional(),
  fit_result: z.enum(["too_small", "ok", "too_large"]).nullable().optional(),
  selected_size: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});
export type StoreFeedbackRequest = z.infer<typeof StoreFeedbackRequest>;

// --- GET /api/analytics/summary response ---

export const DailyImpressions = z.object({
  date: z.string(),
  count: z.number(),
});
export type DailyImpressions = z.infer<typeof DailyImpressions>;

export const ScoreBucket = z.object({
  bucket: z.string(),
  count: z.number(),
});
export type ScoreBucket = z.infer<typeof ScoreBucket>;

export const HighRiskProduct = z.object({
  product_url: z.string(),
  title: z.string().nullable(),
  avg_risk: z.number(),
  impressions: z.number(),
});
export type HighRiskProduct = z.infer<typeof HighRiskProduct>;

export const FeedbackSummary = z.object({
  total: z.number(),
  score_helpful_pct: z.number().nullable(),
  fit_ok_pct: z.number().nullable(),
  fit_too_small_pct: z.number().nullable(),
  fit_too_large_pct: z.number().nullable(),
});
export type FeedbackSummary = z.infer<typeof FeedbackSummary>;

export const StoreAnalyticsSummary = z.object({
  total_impressions: z.number(),
  total_clicks: z.number(),
  avg_final_score: z.number().nullable(),
  avg_latency_ms: z.number().nullable(),
  click_through_rate: z.number().nullable(),
  daily_impressions: z.array(DailyImpressions),
  score_distribution: z.array(ScoreBucket),
  high_risk_products: z.array(HighRiskProduct),
  feedback: FeedbackSummary,
});
export type StoreAnalyticsSummary = z.infer<typeof StoreAnalyticsSummary>;
