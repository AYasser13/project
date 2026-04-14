import { z } from "zod/v4";

// --- Event types ---

export const UserEventType = z.enum([
  "view",
  "click",
  "save",
  "unsave",
  "purchase",
  "not_purchased",
]);
export type UserEventType = z.infer<typeof UserEventType>;

// --- Record event ---

export const RecordEventRequest = z.object({
  event_type: UserEventType,
  product_url: z.string().min(1),
  domain: z.string().min(1),
  store_id: z.string().nullable().optional(),
  product_id: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});
export type RecordEventRequest = z.infer<typeof RecordEventRequest>;

// --- Save / unsave item ---

export const SaveItemRequest = z.object({
  product_url: z.string().min(1),
  domain: z.string().min(1),
  store_id: z.string().nullable().optional(),
  product_id: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
});
export type SaveItemRequest = z.infer<typeof SaveItemRequest>;

export const UnsaveItemRequest = z.object({
  product_url: z.string().min(1),
});
export type UnsaveItemRequest = z.infer<typeof UnsaveItemRequest>;

// --- Record purchase ---

export const RecordPurchaseRequest = z.object({
  product_url: z.string().min(1),
  domain: z.string().min(1),
  store_id: z.string().nullable().optional(),
  product_id: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  selected_size: z.string().nullable().optional(),
  fit_result: z.enum(["too_small", "ok", "too_large"]).nullable().optional(),
  purchased: z.boolean(),
});
export type RecordPurchaseRequest = z.infer<typeof RecordPurchaseRequest>;

// --- Response shapes ---

export const SavedItemResponse = z.object({
  id: z.string(),
  product_url: z.string(),
  domain: z.string(),
  title: z.string().nullable(),
  brand: z.string().nullable(),
  price: z.number().nullable(),
  currency: z.string().nullable(),
  image_url: z.string().nullable(),
  category: z.string().nullable(),
  created_at: z.string(),
});
export type SavedItemResponse = z.infer<typeof SavedItemResponse>;

export const ActivityEntry = z.object({
  id: z.string(),
  event_type: z.string(),
  product_url: z.string(),
  domain: z.string(),
  title: z.string().nullable(),
  brand: z.string().nullable(),
  price: z.number().nullable(),
  created_at: z.string(),
});
export type ActivityEntry = z.infer<typeof ActivityEntry>;

export const PurchaseEntry = z.object({
  id: z.string(),
  product_url: z.string(),
  domain: z.string(),
  title: z.string().nullable(),
  brand: z.string().nullable(),
  price: z.number().nullable(),
  currency: z.string().nullable(),
  selected_size: z.string().nullable(),
  fit_result: z.string().nullable(),
  purchased: z.boolean(),
  created_at: z.string(),
});
export type PurchaseEntry = z.infer<typeof PurchaseEntry>;

export const BehaviorSummary = z.object({
  total_views: z.number(),
  total_clicks: z.number(),
  total_saves: z.number(),
  total_purchases: z.number(),
  total_not_purchased: z.number(),
  unique_domains: z.number(),
  unique_products: z.number(),
});
export type BehaviorSummary = z.infer<typeof BehaviorSummary>;

export const CheckSavedResponse = z.object({
  saved: z.boolean(),
});
export type CheckSavedResponse = z.infer<typeof CheckSavedResponse>;
