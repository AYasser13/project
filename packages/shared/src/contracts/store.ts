import { z } from "zod/v4";

// --- Request schemas ---

export const CreateStoreRequest = z.object({
  name: z.string().min(1, "Store name is required").max(200),
  domain: z.string().min(1, "Domain is required").max(255),
});
export type CreateStoreRequest = z.infer<typeof CreateStoreRequest>;

export const DomainsRequest = z.object({
  domains: z
    .array(z.string().min(1, "Domain must not be empty").max(255))
    .min(1, "At least one domain is required")
    .max(20),
});
export type DomainsRequest = z.infer<typeof DomainsRequest>;

export const IntegrationSettingsRequest = z.object({
  url_pattern: z.string().max(500).nullable(),
  title_selector: z.string().max(500).nullable(),
  price_selector: z.string().max(500).nullable(),
  size_selector: z.string().max(500).nullable(),
  color_selector: z.string().max(500).nullable(),
  theme: z.enum(["auto", "light", "dark", "brand"]),
  placement: z.enum(["pdp", "cart"]),
});
export type IntegrationSettingsRequest = z.infer<
  typeof IntegrationSettingsRequest
>;

// --- Response schemas ---

export const StoreDomainResponse = z.object({
  id: z.string(),
  domain: z.string(),
  created_at: z.string(),
});
export type StoreDomainResponse = z.infer<typeof StoreDomainResponse>;

export const IntegrationSettingsResponse = z.object({
  id: z.string(),
  url_pattern: z.string().nullable(),
  title_selector: z.string().nullable(),
  price_selector: z.string().nullable(),
  size_selector: z.string().nullable(),
  color_selector: z.string().nullable(),
  theme: z.string(),
  placement: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type IntegrationSettingsResponse = z.infer<
  typeof IntegrationSettingsResponse
>;

export const StoreResponse = z.object({
  id: z.string(),
  name: z.string(),
  public_key: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  domains: z.array(StoreDomainResponse),
  integration_settings: IntegrationSettingsResponse.nullable(),
});
export type StoreResponse = z.infer<typeof StoreResponse>;
