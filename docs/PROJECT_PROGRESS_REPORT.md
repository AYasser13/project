# Z-Mall — Project Progress Report

> Generated from repo scan on 2026-02-26. Based on `docs/SYSTEM_SPEC.txt` as the single source of truth.

---

## 1) Project Overview

Z-Mall is a B2B service for fashion stores. Stores install a JavaScript widget via a `<script>` snippet on their product pages. The widget shows shoppers personalised fit, risk, match, and final scores — reducing returns and boosting conversion.

The system has two components:

- **Z-Mall Hub** (`apps/hub`) — Next.js web app + API + PostgreSQL database. Handles shopper auth, camera-based sizing, store onboarding, scoring API, and analytics.
- **Store Widget** (`apps/widget`) — Standalone TypeScript package that runs on store product pages. Detects products, extracts data, calls the Hub scoring API, and renders scores in a Shadow DOM container.

The architecture is split into **8 subsystems** (S1–S8) with shared Zod contracts in `packages/shared`.

---

## 2) Execution Timeline by Phase

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 0 | Monorepo bootstrap from `create-t3-turbo`, restructure to Z-Mall layout | **Complete** |
| Phase 1.5 | Frontend design system + UI implementation (Navy/Beige/Copper theme) | **Complete** |
| Phase 3 | Auth + session + minimal DB (S1) | **Complete** |
| Phase 4 | Camera sizing + Size Fingerprint (S2) | **Complete** |
| Hotfix | CameraCapture MediaPipe reliability + startup fix | **Complete** |
| Hotfix | Skin tone always returns `dark_warm` | **Complete** |
| S3 | Store & Integration (B2B portal + snippet config) | **Complete** |
| S3 Debug | Prisma P2021 table-missing error + signup UX | **Complete** |
| S5 | Scoring Engine (deterministic fit/risk/match/final) | **Complete** |
| S6 | Widget API integration (API client + controller) | **Complete** |
| S6 | Widget Runtime (loader, detection, extraction, real-time scoring) | **Complete** |
| S7 | Telemetry & Insights (events, feedback, analytics) | **Not started** |
| S8 | Platform Security & Governance (CORS, rate limiting, domain allowlist) | **Not started** |

---

## 3) Implemented vs Still Missing

### Implemented (11 of 14 mandatory endpoints)

| Endpoint | File | Status |
|----------|------|--------|
| `POST /api/auth/signup` | `apps/hub/src/app/api/auth/signup/route.ts` | Implemented |
| `POST /api/auth/login` | `apps/hub/src/app/api/auth/login/route.ts` | Implemented |
| `POST /api/auth/logout` | `apps/hub/src/app/api/auth/logout/route.ts` | Implemented |
| `GET /api/auth/me` | `apps/hub/src/app/api/auth/me/route.ts` | Implemented |
| `POST /api/profile/measurements` | `apps/hub/src/app/api/profile/measurements/route.ts` | Implemented |
| `GET /api/profile/me` | `apps/hub/src/app/api/profile/me/route.ts` | Implemented |
| `POST /api/store/create` | `apps/hub/src/app/api/store/create/route.ts` | Implemented |
| `GET /api/store/me` | `apps/hub/src/app/api/store/me/route.ts` | Implemented |
| `POST /api/store/domains` | `apps/hub/src/app/api/store/domains/route.ts` | Implemented |
| `POST /api/store/integration-settings` | `apps/hub/src/app/api/store/integration-settings/route.ts` | Implemented |
| `POST /api/score` | `apps/hub/src/app/api/score/route.ts` | Implemented |

### Not Implemented Yet (3 of 14 mandatory endpoints)

| Endpoint | Subsystem | Reason |
|----------|-----------|--------|
| `POST /api/events` | S7 — Telemetry | Not started |
| `POST /api/feedback` | S7 — Telemetry | Not started |
| `GET /api/analytics/summary` | S7 — Telemetry | Not started |

### Implemented Pages (12 of 12 mandatory)

| Page | File | Status |
|------|------|--------|
| `/` (landing) | `apps/hub/src/app/page.tsx` | Implemented |
| `/auth/signup` | `apps/hub/src/app/auth/signup/page.tsx` | Implemented |
| `/auth/login` | `apps/hub/src/app/auth/login/page.tsx` | Implemented |
| `/onboarding/camera` | `apps/hub/src/app/onboarding/camera/page.tsx` | Implemented |
| `/profile` | `apps/hub/src/app/profile/page.tsx` | Implemented |
| `/return` | `apps/hub/src/app/return/page.tsx` | Implemented |
| `/store/signup` | `apps/hub/src/app/store/signup/page.tsx` | Implemented |
| `/store/dashboard` | `apps/hub/src/app/store/dashboard/page.tsx` | Implemented |
| `/store/dashboard/integration` | `apps/hub/src/app/store/dashboard/integration/page.tsx` | Implemented |
| `/store/dashboard/analytics` | `apps/hub/src/app/store/dashboard/analytics/page.tsx` | Implemented (placeholder data) |
| `/store/dashboard/settings` | `apps/hub/src/app/store/dashboard/settings/page.tsx` | Implemented |
| `/docs` | `apps/hub/src/app/docs/page.tsx` | Implemented |

---

## 4) Breakdown by Category

### 4.1 Backend

| Area | Files | Status |
|------|-------|--------|
| Auth API (S1) | `apps/hub/src/app/api/auth/{signup,login,logout,me}/route.ts` | Complete — bcrypt hashing, JWT HttpOnly cookie, Zod validation |
| Profile API (S2) | `apps/hub/src/app/api/profile/{measurements,me}/route.ts` | Complete — upsert BodyProfile, derived data only |
| Store API (S3) | `apps/hub/src/app/api/store/{create,me,domains,integration-settings}/route.ts` | Complete — CRUD, public key gen, table-missing error handling |
| Score API (S5) | `apps/hub/src/app/api/score/route.ts` | Complete — accepts RawProductPayload, loads fingerprint if authed, returns ScoreResponse |
| Events API (S7) | — | Not implemented yet |
| Feedback API (S7) | — | Not implemented yet |
| Analytics API (S7) | — | Not implemented yet |
| Auth server modules | `apps/hub/src/server/auth/{password,jwt,session}.ts` | Complete |
| DB utilities | `apps/hub/src/server/db/{client,errors}.ts` | Complete — Prisma singleton + P2021 error handling |
| Store utilities | `apps/hub/src/server/store/keys.ts` | Complete — `generatePublicKey()` |
| Middleware | `apps/hub/src/middleware.ts` | Complete — protects `/onboarding/camera`, `/profile`, `/store/signup`, `/store/dashboard/**` |
| Env validation | `apps/hub/src/env.ts` | Complete — `POSTGRES_URL`, `AUTH_SECRET` via `@t3-oss/env-nextjs` |

### 4.2 Frontend

| Area | Files | Status |
|------|-------|--------|
| Design system | `tooling/tailwind/theme.css` | Complete — Navy/Beige/Copper palette, no gradients |
| UI components | `packages/ui/src/components/{button,card,input,badge,logo,score-ring}.tsx` | Complete — cva variants, consistent styling |
| Layout components | `apps/hub/src/app/_components/{site-header,site-footer,auth-layout,header-auth-menu}.tsx` | Complete |
| Store dashboard layout | `apps/hub/src/app/store/dashboard/_components/dashboard-layout.tsx` | Complete — sidebar navigation |
| Landing page | `apps/hub/src/app/page.tsx` | Complete — hero, how-it-works, values, integration snippet, pricing |
| Auth pages | `apps/hub/src/app/auth/{signup,login}/page.tsx` | Complete — shopper/store mode switch, cross-links |
| Camera page | `apps/hub/src/app/onboarding/camera/page.tsx` | Complete — CameraCapture + tips panel |
| Profile page | `apps/hub/src/app/profile/page.tsx` | Complete — fingerprint display, account info, recalibrate button |
| Store pages | `apps/hub/src/app/store/{signup,dashboard,dashboard/*}/page.tsx` | Complete — signup, dashboard overview, integration, settings, analytics (placeholder) |
| Docs page | `apps/hub/src/app/docs/page.tsx` | Complete — snippet guide, attributes table, widget demo link |
| Widget demo | `apps/hub/src/app/docs/widget-demo/{page,widget-embed}.tsx` | Complete — mock PDP with Shadow DOM widget |
| Font system | Inter (body) + Playfair Display (headlines) via `next/font/google` | Complete |

### 4.3 AI / CV (Client-Side Computer Vision)

| Area | Files | Status |
|------|-------|--------|
| Pose detection | `apps/hub/src/app/onboarding/camera/_components/camera-capture.tsx` | Complete — MediaPipe PoseLandmarker, GPU→CPU fallback, pinned versions |
| Skeleton rendering | `apps/hub/src/app/onboarding/camera/_lib/draw.ts` | Complete — canvas overlay with visibility-based opacity |
| Measurement derivation | `apps/hub/src/app/onboarding/camera/_lib/measurements.ts` | Complete — 8 body ratios, body shape classification, confidence score |
| Skin tone estimation | `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts` | Complete — forehead sampling, pixel outlier filtering, rolling 5-frame buffer, corrected warmth formula |
| Privacy enforcement | All CV files | Complete — no image storage/upload, derived numerics only, canvas immediately discarded |

### 4.4 Mathematical Algorithms

| Algorithm | File | Status |
|-----------|------|--------|
| Body measurement ratios | `apps/hub/src/app/onboarding/camera/_lib/measurements.ts` | 8 ratios normalised against body height, unitless |
| Body shape classification | Same file | shoulder-to-hip ratio thresholds → athletic/rectangle/triangle/inverted_triangle/round/other |
| Pose confidence | Same file | Weighted average of key landmark visibility scores |
| Skin tone luminance + warmth | `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts` | `luminance = 0.299r + 0.587g + 0.114b`, `warmth = (r-b)/(r+g+b)` |
| Product normalisation | `apps/hub/src/server/product-data/normalize.ts` | Category mapping (8 categories), fit keyword extraction (7 keywords), material tag extraction (12 tags), size ordering |
| Fit score | `apps/hub/src/server/scoring/engine.ts` | Base 70 + size chart bonus + stretch bonus + confidence bonus; size recommendation via body proportions + fit keyword adjustment |
| Risk score | Same file | Base 20; increases for: missing fingerprint (+25), low confidence (+15), no size chart (+15), no sizes (+15), unknown material (+5) |
| Match score | Same file | Base 50; increases for: known category (+15), colors (+10), fit keywords (+5), known material (+10), body shape affinity (+5) |
| Final score | Same file | `0.45 * fit + 0.25 * (100 - risk) + 0.30 * match` |
| Explanations | Same file | 3–6 contextual bullets based on data quality, never claims certainty when data missing |

### 4.5 Data Structures

| Structure | File | Used By |
|-----------|------|---------|
| `RawProductPayload` | `packages/shared/src/contracts/score.ts` | Widget → API (15 fields: store_id, domain, product_url, product_id, title, brand, price, currency, category, colors, sizes, material, description, size_chart, images) |
| `ProductFeatures` | Same file | S4 → S5 (normalized_category, normalized_colors, normalized_sizes, fit_keywords, material_tags, has_size_chart) |
| `ScoreResponse` | Same file | S5 → Widget (fit_score, risk_score, match_score, final_score, recommended_size, size_confidence, explanations, response_time_ms) |
| `MeasurementsPayload` | `packages/shared/src/contracts/profile.ts` | Camera → API (pose_measurements, body_shape_class, measurement_confidence, skin_tone, no_image_saved) |
| `PoseMeasurements` | Same file | 8 numeric body ratios |
| `SignupRequest` / `LoginRequest` | `packages/shared/src/contracts/auth.ts` | Auth forms → API |
| `CreateStoreRequest` / `DomainsRequest` / `IntegrationSettingsRequest` | `packages/shared/src/contracts/store.ts` | Store forms → API |
| `UserFingerprint` | `apps/hub/src/server/scoring/engine.ts` | Internal — body_shape_class + measurement_confidence + 4 key pose ratios |
| `DerivedRatios` | `apps/hub/src/app/onboarding/camera/_lib/measurements.ts` | Client-side — 8 named body ratios |
| `SkinToneResult` | `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts` | Client-side — avg_rgb + tone_category |

### 4.6 Database / Prisma

**Schema:** `apps/hub/prisma/schema.prisma`

| Model | Table | Status | Fields |
|-------|-------|--------|--------|
| `User` | `users` | Implemented | id, email (unique), name, passwordHash, createdAt, updatedAt |
| `BodyProfile` | `body_profiles` | Implemented | id, userId (unique FK), measurementsJson (JSON), bodyShapeClass, measurementConfidence, skinTone (JSON?), createdAt, updatedAt |
| `Store` | `stores` | Implemented | id, ownerId (unique FK), name, publicKey (unique), createdAt, updatedAt |
| `StoreDomain` | `store_domains` | Implemented | id, storeId (FK), domain, createdAt; unique(storeId, domain) |
| `StoreIntegrationSettings` | `store_integration_settings` | Implemented | id, storeId (unique FK), urlPattern?, titleSelector?, priceSelector?, sizeSelector?, colorSelector?, theme, placement, createdAt, updatedAt |
| `Interaction` | — | **Not implemented yet** | Planned for S7: userId, productUrl, matchScore, purchased |
| `Event` | — | **Not implemented yet** | Planned for S7: store_id, event_type, product_url, metadata |

**Environment:** `POSTGRES_URL` and `AUTH_SECRET` validated in `apps/hub/src/env.ts`.

**DB sync:** `pnpm -F @zmall/hub db:push` (no formal migrations yet; using Prisma `db push`).

### 4.7 Widget Runtime

| Module | File | Status |
|--------|------|--------|
| API client (generic) | `apps/widget/src/api/client.ts` | Complete — `createApiClient({ baseUrl })`, 8s timeout, discriminated `ScoreResult` |
| API client (loader) | `apps/widget/src/api/score.ts` | Complete — `fetchScore(hubUrl, payload)`, 2s timeout, returns `ScoreResponse \| null` |
| Product extractor | `apps/widget/src/extractors/product.ts` | Complete — JSON-LD Product first, then OG + DOM selectors, always returns valid `RawProductPayload` |
| Page detector | `apps/widget/src/loader/detect.ts` | Complete — `isProductPage()` via JSON-LD, og:type, product meta, URL patterns |
| Loader (entry point) | `apps/widget/src/loader/loader.ts` | Complete — reads `data-store-id`, `data-public-key`, `data-theme`, `data-hub-url` from script tag; auto-runs on DOMContentLoaded |
| Controller | `apps/widget/src/controller.ts` | Complete — `runWidget(container, config, product)` for programmatic use |
| Renderer — mount | `apps/widget/src/renderer/mount.ts` | Complete — Shadow DOM mount with `WidgetHandle.update(html)` |
| Renderer — templates | `apps/widget/src/renderer/template.ts` | Complete — `buildWidgetHTML`, `buildLoadingHTML`, `buildErrorHTML`, `buildNoFingerprintHTML`, XSS escaping |
| Renderer — styles | `apps/widget/src/renderer/styles.ts` | Complete — CSS variables for theming, loading spinner, error CTA |
| Theme modes | Loader + controller | Complete — auto, light, dark (custom vars), brand (reads `<meta name="theme-color">`) |
| CDN bundle | — | **Not implemented yet** — widget is TypeScript, no production JS bundle/minifier configured |

### 4.8 Security

| Control | Spec Requirement | Status |
|---------|------------------|--------|
| Password hashing | bcrypt | **Implemented** — `apps/hub/src/server/auth/password.ts`, 12 salt rounds |
| JWT HttpOnly cookies | Required | **Implemented** — `apps/hub/src/server/auth/jwt.ts`, HS256, 7-day expiry, HttpOnly/Secure/SameSite=Lax |
| Route protection | Middleware | **Implemented** — `apps/hub/src/middleware.ts` protects shopper + store routes |
| No secrets in widget | Required | **Implemented** — widget uses only `store_id` + `public_key` |
| No tokens in URLs | Required | **Implemented** — session in cookie only |
| Zod validation | Every endpoint | **Implemented** — all 11 endpoints validate with shared Zod schemas |
| CORS per store domain | Required | **Not implemented yet** |
| Rate limiting per store | Required | **Not implemented yet** |
| Domain allowlist enforcement | Required | **Not implemented yet** |
| Safe logging | Required | **Not implemented yet** |
| Prisma table-missing handling | Hardening | **Implemented** — `apps/hub/src/server/db/errors.ts`, returns 503 on P2021/P2022 |

### 4.9 Docs / Tooling

| Item | Path | Status |
|------|------|--------|
| System Spec | `docs/SYSTEM_SPEC.txt` | Complete — single source of truth |
| Backend Report | `docs/BACKEND_REPORT.md` | Complete |
| Project File Map | `docs/PROJECT_FILE_MAP.md` | Complete |
| Frontend Tokens | `docs/frontend/TOKENS.md` | Complete |
| Frontend Components | `docs/frontend/COMPONENTS.md` | Complete |
| Frontend UI Spec | `docs/frontend/UI_SPEC.md` | Complete |
| ESLint config | `tooling/eslint/` | Complete |
| Prettier config | `tooling/prettier/` | Complete |
| Tailwind config | `tooling/tailwind/` | Complete |
| TypeScript config | `tooling/typescript/` | Complete |
| Turborepo | `turbo.json` | Complete |
| pnpm workspaces | `pnpm-workspace.yaml` | Complete |
| Unit tests | — | **Not implemented yet** — spec requires "minimal tests for matching" |

---

## 5) Current State of the System

The system **compiles and builds cleanly** (`pnpm build` passes for all 3 build targets: `@zmall/shared`, `@zmall/widget`, `@zmall/hub`). TypeScript strict mode is enforced across all packages. No lint errors.

**What works end-to-end today:**

1. **Shopper flow:** Signup → Login → Camera sizing (MediaPipe pose detection with skeleton overlay) → Measurements saved to DB → Profile shows Size Fingerprint summary → Recalibrate.

2. **Store owner flow:** Signup (with shopper/store mode switch) → Store creation (generates public key) → Dashboard (store info, domains, KPI placeholders) → Integration page (snippet generator, domain management, selector settings) → Settings page (widget appearance, API keys).

3. **Scoring flow:** Widget on store page → Detects PDP → Extracts product data (JSON-LD → DOM fallback) → POST /api/score → Server normalises product data (S4) → Server computes fit/risk/match/final scores (S5) → Widget renders scores in Shadow DOM with loading/success/error states.

4. **Widget lifecycle:** Script tag loads → reads `data-store-id`/`data-public-key`/`data-theme` → `isProductPage()` detection → Show loading spinner → Extract product → Call scoring API (2s timeout) → Render scores or safe fallback. Never crashes host page.

**File counts:**

| Package | Source Files |
|---------|-------------|
| `apps/hub/src/` | 47 files |
| `apps/widget/src/` | 10 files |
| `packages/shared/src/` | 5 files |
| `docs/` | 6 files |
| **Total source** | **68 files** |

---

## 6) Remaining Work

### Must-Have (per SYSTEM_SPEC)

| Item | Subsystem | Effort |
|------|-----------|--------|
| `POST /api/events` — store widget telemetry events | S7 | Medium |
| `POST /api/feedback` — shopper feedback on scores | S7 | Medium |
| `GET /api/analytics/summary` — store KPIs and distributions | S7 | Medium |
| Prisma models for `Interaction` / `Event` / `Feedback` | S7 | Small |
| Store analytics dashboard with real data (replace placeholders) | S7 | Medium |
| Dynamic CORS per store domain allowlist | S8 | Medium |
| Rate limiting per store | S8 | Medium |
| Origin enforcement on `/api/score` | S8 | Small |
| Safe logging (no sensitive data in logs) | S8 | Small |
| Minimal unit tests for scoring engine | S5 | Small |

### Should-Have (for production readiness)

| Item | Notes |
|------|-------|
| Widget CDN bundle | Currently TypeScript — needs a bundler (esbuild/rollup) to produce a single `loader.js` |
| Prisma migrations (replace `db push` with `migrate`) | For production database management |
| Score caching (per user+product+store) | Spec mentions caching for performance |
| Preferences API (`POST /api/profile/preferences`) | Mentioned in user rules but not in SYSTEM_SPEC mandatory endpoints |
| `/return` page with actual redirect logic | Currently a static "Returning..." page |
| Delete account functionality | UI button exists but no backend handler |

---

## 7) Overall Completion Percentage

### By Subsystem

| Subsystem | Weight | Completion | Notes |
|-----------|--------|------------|-------|
| S1 — Identity & Access | 12.5% | **100%** | All 4 endpoints, bcrypt, JWT, middleware |
| S2 — Shopper Profile | 12.5% | **95%** | Camera, measurements, skin tone, profile. Missing: preferences. |
| S3 — Store & Integration | 12.5% | **90%** | All 4 endpoints, dashboard, snippet config. Missing: real analytics. |
| S4 — Product Data | 12.5% | **100%** | Server-side normaliser + client-side extractor |
| S5 — Scoring | 12.5% | **95%** | Full engine + API. Missing: unit tests, caching. |
| S6 — Widget Runtime | 12.5% | **90%** | Loader, detection, extraction, rendering, theming. Missing: CDN bundle. |
| S7 — Telemetry & Insights | 12.5% | **5%** | Only placeholder analytics UI. No backend endpoints. |
| S8 — Platform Security | 12.5% | **15%** | Auth middleware exists. No CORS, rate limiting, domain allowlist. |

### Summary

| Metric | Value |
|--------|-------|
| Mandatory endpoints implemented | **11 / 14** (79%) |
| Mandatory pages implemented | **12 / 12** (100%) |
| Database models implemented | **5 / ~7** (71%) |
| Shared Zod contracts | **4 contract files** (auth, profile, score, store) |
| Unit tests | **0** |
| Subsystems substantially complete (>80%) | **6 / 8** |
| **Overall project completion** | **~73%** |

The core product loop — shopper sizing, store onboarding, product scoring, and widget rendering — is fully functional. The remaining ~27% is primarily S7 (telemetry) and S8 (security hardening), plus production packaging.

---

*Report generated from repo at `d:\Z-04`. Based solely on existing files and `docs/SYSTEM_SPEC.txt`. No features were invented.*
