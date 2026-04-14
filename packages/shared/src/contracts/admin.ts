import { z } from "zod/v4";

// --- Admin auth ---

export const AdminLoginRequest = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export type AdminLoginRequest = z.infer<typeof AdminLoginRequest>;

// --- Subscription status (legacy lowercase + new uppercase) ---

export const SubscriptionStatus = z.enum([
  "active",
  "paused",
  "disabled",
  "ACTIVE",
  "PAUSED",
  "CANCELED",
]);
export type SubscriptionStatus = z.infer<typeof SubscriptionStatus>;

// --- Admin actions ---

export const UpdateSubscriptionRequest = z.object({
  store_id: z.string().min(1),
  status: SubscriptionStatus,
  reason: z.string().max(500).optional(),
});
export type UpdateSubscriptionRequest = z.infer<typeof UpdateSubscriptionRequest>;

export const AddAdminRequest = z.object({
  email: z.email("Invalid email address"),
  name: z.string().min(1).max(100),
});
export type AddAdminRequest = z.infer<typeof AddAdminRequest>;

export const UpdateAdminRequest = z.object({
  admin_id: z.string().min(1),
  email: z.email("Invalid email address").optional(),
  name: z.string().min(1).max(100).optional(),
  is_active: z.boolean().optional(),
  password: z.string().min(4, "Password must be at least 4 characters").optional(),
});
export type UpdateAdminRequest = z.infer<typeof UpdateAdminRequest>;

export const DeleteAdminRequest = z.object({
  admin_id: z.string().min(1),
});
export type DeleteAdminRequest = z.infer<typeof DeleteAdminRequest>;

// --- Response shapes ---

export const AdminDashboardStats = z.object({
  total_users: z.number(),
  total_stores: z.number(),
  active_stores: z.number(),
  paused_stores: z.number(),
  disabled_stores: z.number(),
  users_with_profile: z.number(),
});
export type AdminDashboardStats = z.infer<typeof AdminDashboardStats>;

export const AdminUserRow = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  has_body_profile: z.boolean(),
  has_store: z.boolean(),
  created_at: z.string(),
});
export type AdminUserRow = z.infer<typeof AdminUserRow>;

export const AdminStoreRow = z.object({
  id: z.string(),
  name: z.string(),
  owner_email: z.string(),
  owner_name: z.string(),
  public_key: z.string(),
  domain_count: z.number(),
  plan: z.string(),
  subscription_status: SubscriptionStatus,
  created_at: z.string(),
});
export type AdminStoreRow = z.infer<typeof AdminStoreRow>;

export const AuditLogEntry = z.object({
  id: z.string(),
  admin_email: z.string(),
  action: z.string(),
  target_type: z.string(),
  target_id: z.string(),
  details: z.string().nullable(),
  created_at: z.string(),
});
export type AuditLogEntry = z.infer<typeof AuditLogEntry>;
