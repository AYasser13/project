# Z-Mall — Project File Map

> Ownership-ready report. All paths relative to repo root. Last updated 2026-02-26.

---

## 1) Backend (API + server modules)

### Primary folders

- `apps/hub/src/app/api/` — Next.js Route Handlers (REST endpoints)
- `apps/hub/src/server/` — Server-side business logic, organized by subsystem
- `apps/hub/src/` — Middleware and env validation

### Key files

| Path | Responsibility |
|---|---|
| `apps/hub/src/app/api/auth/signup/route.ts` | POST /api/auth/signup — create account, bcrypt hash, set JWT cookie |
| `apps/hub/src/app/api/auth/login/route.ts` | POST /api/auth/login — verify password, issue JWT cookie |
| `apps/hub/src/app/api/auth/logout/route.ts` | POST /api/auth/logout — clear session cookie |
| `apps/hub/src/app/api/auth/me/route.ts` | GET /api/auth/me — return current user from session |
| `apps/hub/src/app/api/profile/measurements/route.ts` | POST /api/profile/measurements — validate + upsert BodyProfile |
| `apps/hub/src/app/api/profile/me/route.ts` | GET /api/profile/me — return user + body fingerprint |
| `apps/hub/src/app/api/store/create/route.ts` | POST /api/store/create — create store + initial domain, generate public_key |
| `apps/hub/src/app/api/store/me/route.ts` | GET /api/store/me — return store + domains + integration settings |
| `apps/hub/src/app/api/store/domains/route.ts` | POST /api/store/domains — replace allowed domains list |
| `apps/hub/src/app/api/store/integration-settings/route.ts` | POST /api/store/integration-settings — upsert selectors, theme, placement |
| `apps/hub/src/app/api/score/route.ts` | POST /api/score — Zod-validate RawProductPayload, normalize (S4), score (S5), return ScoreResponse |
| `apps/hub/src/app/api/profile/events/route.ts` | POST /api/profile/events — record user behavior event (view, click, save, purchase) |
| `apps/hub/src/app/api/profile/saved/route.ts` | GET/POST/DELETE /api/profile/saved — list, save, unsave, check saved items |
| `apps/hub/src/app/api/profile/purchases/route.ts` | GET/POST /api/profile/purchases — purchase history + record purchase |
| `apps/hub/src/app/api/profile/activity/route.ts` | GET /api/profile/activity — recent activity feed + behavior summary |
| `apps/hub/src/server/auth/jwt.ts` | JWT sign/verify (jose), HttpOnly cookie helpers |
| `apps/hub/src/server/auth/password.ts` | bcrypt hash/compare (bcryptjs, 12 rounds) |
| `apps/hub/src/server/auth/session.ts` | `getCurrentUser()` — cookie → JWT → DB lookup |
| `apps/hub/src/server/db/client.ts` | Prisma client singleton (global dev cache) |
| `apps/hub/src/server/db/errors.ts` | `isTableMissing()` — catches Prisma P2021/P2022, returns safe 503 |
| `apps/hub/src/server/store/keys.ts` | `generatePublicKey()` — crypto.randomBytes-based `pk_live_*` |
| `apps/hub/src/server/product-data/normalize.ts` | S4 normalizer: `normalizeProduct()` — category mapping, size ordering, fit keywords, material tags |
| `apps/hub/src/server/scoring/engine.ts` | S5 scoring engine: `computeScore()` — fit/risk/match/final scores, size recommendation, explanations |
| `apps/hub/src/server/user-data/queries.ts` | User data queries: getSavedItems, getRecentActivity, getPurchaseHistory, getBehaviorSummary, isItemSaved |
| `apps/hub/src/server/telemetry/queries.ts` | Store analytics: getStoreAnalytics() — impressions, clicks, scores, latency, distribution, risk products, feedback |
| `apps/hub/src/app/api/events/route.ts` | POST /api/events — record store-scoped telemetry event (impression, click, score, latency) |
| `apps/hub/src/app/api/feedback/route.ts` | POST /api/feedback — record shopper feedback (score_helpful, fit_result) |
| `apps/hub/src/app/api/analytics/summary/route.ts` | GET /api/analytics/summary — aggregated store analytics (owner-scoped, PRO-gated) |
| `apps/hub/src/app/api/admin/login/route.ts` | POST /api/admin/login — admin auth, bcrypt verify, JWT cookie, 503 if no admins |
| `apps/hub/src/app/api/admin/init/route.ts` | POST /api/admin/init — bootstrap default admin (admin@gmail.com / admin) |
| `apps/hub/src/app/api/admin/admins/route.ts` | GET/POST/PATCH/DELETE /api/admin/admins — full admin CRUD (list, add, update, delete) |
| `apps/hub/src/app/api/admin/stores/[id]/plan/route.ts` | PATCH /api/admin/stores/[id]/plan — toggle FREE ↔ PRO (admin-only, audit-logged) |
| `apps/hub/src/app/api/admin/stores/[id]/status/route.ts` | PATCH /api/admin/stores/[id]/status — set ACTIVE / PAUSED / CANCELED (admin-only) |
| `apps/hub/src/server/plan/plan.service.ts` | Plan enforcement: getStoreByPublicKey, isStoreActive, storeHasFeature, planRestrictedResponse |
| `apps/hub/src/middleware.ts` | Next.js middleware protecting /onboarding/camera, /profile, /store/signup, /store/dashboard/** |
| `apps/hub/src/env.ts` | Zod-validated env vars (POSTGRES_URL, AUTH_SECRET) |

### Placeholder subsystem directories (not yet implemented)

| Path | Future subsystem |
|---|---|
| `apps/hub/src/server/security/` | S8 — CORS, rate limiting, domain allowlist |

### Summary

16+ endpoints implemented. Auth (S1), profile (S2), store (S3), scoring (S5), product normalization (S4), telemetry (S7), admin (ADMIN-1), and business model (BUSINESS-MODEL) are complete. Security middleware (S8 — CORS, rate limiting) is not yet implemented.

---

## 2) Frontend (Hub UI)

### Primary folders

- `apps/hub/src/app/` — Next.js App Router pages and layouts
- `apps/hub/src/app/_components/` — Shared page-level components (header, footer, auth layout)
- `packages/ui/src/components/` — Reusable design-system components

### Key files

| Path | Responsibility |
|---|---|
| `apps/hub/src/app/layout.tsx` | Root layout: Inter + Playfair Display fonts, theme classes |
| `apps/hub/src/app/styles.css` | Tailwind entry point, global styles |
| `apps/hub/src/app/page.tsx` | Landing page (hero, how-it-works, values, integration snippet, pricing) |
| `apps/hub/src/app/_components/site-header.tsx` | Auth-aware header (async server component) |
| `apps/hub/src/app/_components/site-footer.tsx` | Site footer |
| `apps/hub/src/app/_components/auth-layout.tsx` | Split-screen layout for auth pages |
| `apps/hub/src/app/_components/header-auth-menu.tsx` | Client component: avatar + logout |
| `apps/hub/src/app/auth/login/page.tsx` | Login form with cross-links (shopper signup / store registration) |
| `apps/hub/src/app/auth/signup/page.tsx` | Signup form with Shopper/Store Owner mode switch |
| `apps/hub/src/app/onboarding/camera/page.tsx` | Camera sizing page (server shell + client capture) |
| `apps/hub/src/app/onboarding/camera/_components/camera-capture.tsx` | WebRTC + MediaPipe Pose client component (GPU→CPU fallback) |
| `apps/hub/src/app/profile/page.tsx` | Shopper profile (fingerprint display, skin tone swatch, all ratios, recalibrate) |
| `apps/hub/src/app/return/page.tsx` | Redirect helper (loading animation) |
| `apps/hub/src/app/store/signup/page.tsx` | Store owner signup form with cross-links |
| `apps/hub/src/app/store/dashboard/layout.tsx` | Dashboard layout wrapper |
| `apps/hub/src/app/store/dashboard/page.tsx` | Dashboard overview (store info, domains, KPI placeholders) |
| `apps/hub/src/app/store/dashboard/_components/dashboard-layout.tsx` | Sidebar navigation for dashboard |
| `apps/hub/src/app/store/dashboard/integration/page.tsx` | Widget snippet generator, domain management, selector settings |
| `apps/hub/src/app/store/dashboard/analytics/page.tsx` | Analytics charts (placeholder data) |
| `apps/hub/src/app/store/dashboard/settings/page.tsx` | Store profile, widget appearance, API keys |
| `apps/hub/src/app/docs/page.tsx` | Snippet install guide, attributes table, theme modes |
| `apps/hub/src/app/docs/widget-demo/page.tsx` | Fake PDP page for widget demo |
| `apps/hub/src/app/docs/widget-demo/widget-embed.tsx` | Client component: mounts widget into Shadow DOM |
| `packages/ui/src/index.ts` | UI package barrel export (cn utility) |
| `packages/ui/src/components/button.tsx` | Button component (primary/secondary/ghost/destructive/link) |
| `packages/ui/src/components/card.tsx` | Card, CardHeader, CardTitle, CardContent, CardFooter |
| `packages/ui/src/components/input.tsx` | Input + Textarea with label/error states |
| `packages/ui/src/components/badge.tsx` | Status badge variants |
| `packages/ui/src/components/logo.tsx` | Z-Mall wordmark |
| `packages/ui/src/components/score-ring.tsx` | SVG circular progress ring |

### Summary

All 12 mandatory pages are implemented. Auth pages include a Shopper/Store Owner mode switch and cross-links. The design system uses Navy + Beige + Copper palette (no gradients) defined in `tooling/tailwind/theme.css`. Protected pages are guarded by middleware.

---

## 3) Widget Runtime (store script runtime — S6)

### Primary folders

- `apps/widget/src/api/` — API clients for /api/score
- `apps/widget/src/extractors/` — Product data extraction from store pages
- `apps/widget/src/loader/` — Self-bootstrapping loader + PDP detection
- `apps/widget/src/renderer/` — Shadow DOM renderer (styles, templates, mount)
- `apps/widget/src/` — Controller and package entry

### Key files

| Path | Responsibility |
|---|---|
| `apps/widget/src/index.ts` | Package entry: exports all modules and types |
| `apps/widget/src/api/client.ts` | `createApiClient()` — generic score fetcher, 8s timeout, discriminated ScoreResult |
| `apps/widget/src/api/score.ts` | `fetchScore()` — focused 2s-timeout fetcher for loader, returns ScoreResponse or null |
| `apps/widget/src/api/events.ts` | `emitEvent()` — fire-and-forget user behavior event emitter (view, click, save) |
| `apps/widget/src/api/saved.ts` | `checkSaved()`, `saveItem()`, `unsaveItem()` — saved items API client |
| `apps/widget/src/api/telemetry.ts` | `emitStoreEvent()`, `emitFeedback()` — store-scoped telemetry + feedback emitters |
| `apps/widget/src/extractors/product.ts` | `extractProduct()` — JSON-LD Product → Open Graph → DOM selectors → minimal fallback |
| `apps/widget/src/loader/detect.ts` | `isProductPage()` — URL patterns, JSON-LD, og:type, product meta signals |
| `apps/widget/src/loader/loader.ts` | Self-bootstrapping entry: reads data-* from script tag, detects PDP, extracts, scores, renders |
| `apps/widget/src/controller.ts` | `runWidget()` — programmatic lifecycle (mount → loading → API → render) |
| `apps/widget/src/renderer/mount.ts` | `mountWidget()` + `createWidgetMount()` — Shadow DOM mount with updatable handle |
| `apps/widget/src/renderer/styles.ts` | `WIDGET_CSS` — CSS variable theming (--zm-*), loading spinner, error states |
| `apps/widget/src/renderer/template.ts` | `buildWidgetHTML()`, `buildLoadingHTML()`, `buildErrorHTML()`, `buildNoFingerprintHTML()` — XSS-safe HTML generators |

### Summary

The widget runtime is fully implemented for MVP. The loader reads `data-store-id`, `data-public-key`, `data-theme`, and `data-hub-url` from the `<script>` tag, detects product pages, extracts product data best-effort, calls POST /api/score with a 2s timeout, and renders scores (or safe fallback) in a Shadow DOM container. Theme modes (auto/light/dark/brand) are supported. Not yet bundled as a production CDN `loader.js`.

---

## 4) Math Logic (measurements, confidence, scoring math)

### Primary folders

- `apps/hub/src/app/onboarding/camera/_lib/` — Client-side CV measurement derivation
- `apps/hub/src/server/scoring/` — Server-side deterministic scoring engine
- `apps/hub/src/server/product-data/` — Server-side product normalization

### Key files

| Path | Responsibility |
|---|---|
| `apps/hub/src/app/onboarding/camera/_lib/measurements.ts` | Derives 8 body ratios from 33 MediaPipe Pose landmarks; classifies body shape; computes confidence from landmark visibility |
| `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts` | Forehead-region sampling, pixel outlier filtering, rolling 5-frame buffer, warmth=(r-b)/(r+g+b) classification |
| `apps/hub/src/app/onboarding/camera/_lib/draw.ts` | Draws skeleton overlay (12 bone connections + 13 joint dots) onto a 2D canvas |
| `apps/hub/src/server/scoring/engine.ts` | S5 scoring engine: computeFitScore (body proportions → size recommendation), computeRiskScore (data quality penalties), computeMatchScore (category + color + material affinity), final = 0.45*fit + 0.25*(100-risk) + 0.30*match, 3–6 explanation bullets |
| `apps/hub/src/server/product-data/normalize.ts` | S4 normalizer: category mapping (8 categories via keyword matching), size ordering, fit keyword extraction (7 patterns), material tag extraction (12 patterns) |

### Summary

Math logic spans client-side CV (pose ratios, body shape, skin tone) and server-side scoring (fit/risk/match/final). All algorithms are deterministic, explainable, and documented. The scoring engine is a pure function with no ML or DOM dependencies.

---

## 5) Extraction (product extraction, normalization, parsing)

### Primary folders

- `apps/hub/src/server/product-data/` — Server-side normalization (S4)
- `apps/widget/src/extractors/` — Client-side DOM extraction (S6)
- `apps/widget/src/loader/` — Product page detection (S6)

### Key files

| Path | Responsibility |
|---|---|
| `apps/hub/src/server/product-data/normalize.ts` | S4: RawProductPayload → ProductFeatures (category, colors, sizes, fit_keywords, material_tags, has_size_chart) |
| `apps/widget/src/extractors/product.ts` | S6: JSON-LD Product extraction → OG meta → DOM selectors (sizes, colors, price, description) → minimal fallback |
| `apps/widget/src/loader/detect.ts` | S6: `isProductPage()` — JSON-LD, og:type, product:price meta, URL pattern heuristics |

### Summary

Product extraction is fully implemented across two layers. The widget (client-side) extracts raw data from store pages using JSON-LD, Open Graph, and DOM selectors. The Hub (server-side) normalizes that raw data into typed ProductFeatures for the scoring engine.

---

## 6) Database (Prisma schema, migrations, seed, env)

### Primary folders

- `apps/hub/prisma/` — Prisma schema
- `apps/hub/src/server/db/` — DB client and error utilities

### Key files

| Path | Responsibility |
|---|---|
| `apps/hub/prisma/schema.prisma` | Defines User, BodyProfile, Store, StoreDomain, StoreIntegrationSettings, Admin, AuditLog, UserEvent, SavedItem, PurchaseRecord, StoreEvent, StoreFeedback models |
| `apps/hub/src/server/db/client.ts` | Prisma client singleton with global dev cache |
| `apps/hub/src/server/db/errors.ts` | `isTableMissing()` — P2021/P2022 detection, safe 503 response |
| `apps/hub/src/env.ts` | Validates POSTGRES_URL and AUTH_SECRET via Zod |
| `.env.example` | Template with POSTGRES_URL and AUTH_SECRET placeholders |

### Models

| Model | Table | Relations |
|---|---|---|
| `User` | `users` | → BodyProfile (1:1), → Store (1:1), → UserEvent[], → SavedItem[], → PurchaseRecord[] |
| `BodyProfile` | `body_profiles` | ← User (FK userId) |
| `Store` | `stores` | ← User (FK ownerId), → StoreDomain[], → StoreIntegrationSettings (1:1); includes plan (FREE/PRO), subscriptionStatus (ACTIVE/PAUSED/CANCELED), planStartedAt, planUpdatedAt |
| `StoreDomain` | `store_domains` | ← Store (FK storeId), unique(storeId, domain) |
| `StoreIntegrationSettings` | `store_integration_settings` | ← Store (FK storeId, unique) |
| `Admin` | `admins` | → AuditLog[]; email (unique), passwordHash, isActive |
| `AuditLog` | `audit_logs` | ← Admin (FK adminId); action, targetType, targetId, details |
| `UserEvent` | `user_events` | ← User (FK userId); eventType, productUrl, domain, metadata (JSON), indexed |
| `SavedItem` | `saved_items` | ← User (FK userId); productUrl (unique per user), domain, product metadata, imageUrl |
| `PurchaseRecord` | `purchase_records` | ← User (FK userId); productUrl, selectedSize, fitResult, purchased boolean |
| `StoreEvent` | `store_events` | Store-scoped telemetry: storeId, eventType (impression/click/score/latency), scores, latencyMs, indexed |
| `StoreFeedback` | `store_feedbacks` | Store-scoped feedback: storeId, productUrl, scoreHelpful, fitResult, selectedSize, notes |

### Summary

PostgreSQL via Prisma with 12 models covering auth (User), sizing (BodyProfile), store management (Store, StoreDomain, StoreIntegrationSettings), admin (Admin, AuditLog), user data (UserEvent, SavedItem, PurchaseRecord), and store telemetry (StoreEvent, StoreFeedback). No formal migrations yet (using `prisma db push`). No seed file.

---

## 7) Shared Contracts & Types

### Primary folders

- `packages/shared/src/contracts/` — Zod schemas for API validation

### Key files

| Path | Responsibility |
|---|---|
| `packages/shared/src/index.ts` | Barrel export for all contracts and types |
| `packages/shared/src/contracts/auth.ts` | SignupRequest, LoginRequest, AuthUser, AuthResponse, AuthError |
| `packages/shared/src/contracts/profile.ts` | PoseMeasurements, SkinTone, BodyShapeClass, MeasurementsPayload, ProfileMeResponse |
| `packages/shared/src/contracts/score.ts` | RawProductPayload, FitKeyword, MaterialTag, ProductFeatures, ScoreResponse |
| `packages/shared/src/contracts/store.ts` | CreateStoreRequest, DomainsRequest, IntegrationSettingsRequest, StoreDomainResponse, IntegrationSettingsResponse, StoreResponse |
| `packages/shared/src/contracts/admin.ts` | AdminLoginRequest, SubscriptionStatus, UpdateSubscriptionRequest, AddAdminRequest, UpdateAdminRequest, AdminDashboardStats, AdminUserRow, AdminStoreRow, AuditLogEntry |
| `packages/shared/src/contracts/user-data.ts` | UserEventType, RecordEventRequest, SaveItemRequest, UnsaveItemRequest, RecordPurchaseRequest, SavedItemResponse, ActivityEntry, PurchaseEntry, BehaviorSummary, CheckSavedResponse |
| `packages/shared/src/contracts/analytics.ts` | StoreEventRequest, StoreFeedbackRequest, StoreAnalyticsSummary, DailyImpressions, ScoreBucket, HighRiskProduct, FeedbackSummary |
| `packages/shared/src/contracts/plans.ts` | PlanType (FREE/PRO), PlanSubscriptionStatus (ACTIVE/PAUSED/CANCELED), PlanFeature, PLAN_FEATURES matrix, hasFeature() helper, UpdateStorePlanRequest, UpdateStoreStatusRequest, StorePlanInfo, PlanRestrictedError |

### Summary

All active API input/output schemas are Zod v4, shared between Hub and Widget. Eight contract files cover auth, profile, scoring, store, admin, user-data, analytics, and plans.

---

## 8) Tooling & Config (eslint/prettier/tailwind/tsconfig)

### Primary folders

- `tooling/eslint/` — Shared ESLint configs (base, nextjs, react)
- `tooling/prettier/` — Shared Prettier config
- `tooling/tailwind/` — Tailwind theme + PostCSS config
- `tooling/typescript/` — Shared tsconfig bases

### Key files

| Path | Responsibility |
|---|---|
| `tooling/eslint/base.ts` | Base ESLint rules (turbo plugin, TS parser) |
| `tooling/eslint/nextjs.ts` | Next.js-specific ESLint rules |
| `tooling/eslint/react.ts` | React-specific ESLint rules |
| `tooling/prettier/index.js` | Prettier config (import sort, tailwind plugin) |
| `tooling/tailwind/theme.css` | Design tokens: Navy+Beige+Copper palette, shadows, radii, font vars |
| `tooling/tailwind/postcss-config.js` | PostCSS config (tailwindcss plugin) |
| `tooling/typescript/base.json` | Base tsconfig (strict mode, ES2022) |
| `tooling/typescript/compiled-package.json` | tsconfig for compiled packages (declaration emit) |
| `turbo.json` | Turborepo pipeline (build, dev, typecheck, lint, format, clean) |
| `pnpm-workspace.yaml` | Workspace packages, dependency catalogs, build allowlist |
| `package.json` | Root monorepo scripts + devDependencies |

### Summary

Monorepo managed by pnpm workspaces + Turborepo. Shared tooling configs are published as internal workspace packages (@zmall/eslint-config, @zmall/prettier-config, @zmall/tailwind-config, @zmall/tsconfig). TypeScript strict mode everywhere.

---

## 9) Docs & Runbooks

### Key files

| Path | Responsibility |
|---|---|
| `docs/SYSTEM_SPEC.txt` | Single source of truth: 8-subsystem architecture, endpoints, data contracts, constraints |
| `docs/PROJECT_FILE_MAP.md` | This file — ownership-ready file inventory |
| `docs/PROJECT_PROGRESS_REPORT.md` | Full project progress report with completion percentages |
| `docs/BACKEND_REPORT.md` | Backend architecture, API surface, auth/session, DB, security analysis |
| `docs/frontend/TOKENS.md` | Design tokens reference: colors, typography, radii, shadows, widget CSS variables |
| `docs/frontend/COMPONENTS.md` | Reusable UI component catalog, props, usage rules |
| `docs/frontend/UI_SPEC.md` | Page layout descriptions, widget anatomy |
| `README.md` | Setup instructions, route table, subsystem boundaries |

### Summary

`docs/SYSTEM_SPEC.txt` is the canonical reference. Three project reports (file map, progress, backend) provide handoff documentation. Frontend design docs live in `docs/frontend/`.

---

## 10) Tests

(none yet)

When added, tests should follow this structure:

| Future path | What belongs there |
|---|---|
| `apps/hub/__tests__/` or `apps/hub/src/**/*.test.ts` | API route tests, server module unit tests |
| `packages/shared/src/**/*.test.ts` | Contract validation tests |
| `apps/widget/src/**/*.test.ts` | Widget extractor + renderer tests |
| `apps/hub/src/app/onboarding/camera/_lib/*.test.ts` | Measurement derivation + body shape classification unit tests |
| `apps/hub/src/server/scoring/*.test.ts` | Scoring engine unit tests (priority) |

Priority test candidates: scoring engine (pure deterministic logic), measurement math, Zod contract validation, auth endpoints.

---

## Suggested Ownership

| Category | Suggested Owner Role | Paths |
|---|---|---|
| Backend — Auth (S1) | Backend Engineer | `apps/hub/src/app/api/auth/`, `apps/hub/src/server/auth/`, `apps/hub/src/middleware.ts` |
| Backend — Profile (S2) | Backend Engineer | `apps/hub/src/app/api/profile/` |
| Backend — Store (S3) | Backend Engineer | `apps/hub/src/app/api/store/`, `apps/hub/src/server/store/` |
| Backend — Product Data (S4) | Backend Engineer | `apps/hub/src/server/product-data/` |
| Backend — Scoring (S5) | Backend / Algorithm Engineer | `apps/hub/src/server/scoring/`, `apps/hub/src/app/api/score/` |
| Backend — Telemetry (S7) | Backend Engineer | `apps/hub/src/server/telemetry/` (not yet implemented) |
| Backend — Security (S8) | Backend / Security Engineer | `apps/hub/src/server/security/` (not yet implemented) |
| Frontend — Hub UI | Frontend Engineer | `apps/hub/src/app/`, `apps/hub/src/app/_components/` |
| Frontend — Design System | Frontend / Design Engineer | `packages/ui/`, `tooling/tailwind/theme.css`, `docs/frontend/` |
| Camera CV — Measurements | Frontend / CV Engineer | `apps/hub/src/app/onboarding/camera/_lib/`, `apps/hub/src/app/onboarding/camera/_components/` |
| Widget Runtime (S6) | Frontend Engineer | `apps/widget/` |
| Database | Backend Engineer | `apps/hub/prisma/`, `apps/hub/src/server/db/`, `.env.example` |
| Shared Contracts | Full-Stack (any) | `packages/shared/` |
| Tooling & Config | DevOps / Lead | `tooling/`, `turbo.json`, `pnpm-workspace.yaml`, `package.json` |
| Docs | Tech Lead / All | `docs/`, `README.md` |
| Tests | All (per subsystem) | (none yet) |
