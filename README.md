# Z-Mall

Fit-aware scoring for fashion stores. B2B widget + shopper hub.

## Phase 4 complete: Camera Sizing + Size Fingerprint (S2)

WebRTC camera + MediaPipe Pose skeleton overlay for body measurement capture.
Derived numeric ratios, body shape classification, measurement confidence, optional skin tone.
Size Fingerprint persisted via Prisma BodyProfile model. Profile page shows stored data.
No scoring, store portal, widget networking, or telemetry yet.
alo alo alo ya ya ya ya ya ya
## Monorepo layout

```
apps/
  hub/          — Next.js web app (shopper + store owner portal + API)
  widget/       — Store widget runtime (loader.js, Shadow DOM UI)
packages/
  shared/       — Shared Zod contracts, types, utilities
  ui/           — Shared UI components + design tokens
tooling/
  eslint/       — ESLint configs
  prettier/     — Prettier config
  tailwind/     — Tailwind CSS theme + PostCSS config
  typescript/   — Shared tsconfig bases
docs/           — System spec + documentation
```
any++
## Prerequisites

- Node.js >= 22.21.0
- pnpm >= 10.19.0

## Setup

```bash
# Install dependencies
pnpm install

# Copy env and configure
cp .env.example .env
# Edit .env → set POSTGRES_URL and AUTH_SECRET

# Push Prisma schema to DB (creates tables)
pnpm -F @zmall/hub db:push

# Run Hub dev server
pnpm dev:hub

# Build all packages
pnpm build

# Type-check
pnpm typecheck
```

## API endpoints

| Endpoint | Subsystem | Description |
|---|---|---|
| `POST /api/auth/signup` | S1 | Create account (name, email, password) |
| `POST /api/auth/login` | S1 | Log in (email, password) |
| `POST /api/auth/logout` | S1 | Clear session cookie |
| `GET  /api/auth/me` | S1 | Get current user from session |
| `POST /api/profile/measurements` | S2 | Save derived body measurements |
| `GET  /api/profile/me` | S2 | Get user profile + body fingerprint |

## Hub routes

| Path | Description |
|---|---|
| `/` | Landing (hero, how-it-works, values, integration, pricing) |
| `/auth/signup` | Shopper signup — calls POST /api/auth/signup |
| `/auth/login` | Shopper login — calls POST /api/auth/login |
| `/onboarding/camera` | WebRTC + MediaPipe Pose capture (protected) |
| `/profile` | Size Fingerprint display + recalibrate (protected) |
| `/return` | Redirect helper (loading animation) |
| `/store/signup` | Store owner signup (split auth layout) |
| `/store/dashboard` | Store dashboard overview (KPIs + charts) |
| `/store/dashboard/integration` | Snippet + domains + URL patterns |
| `/store/dashboard/analytics` | Charts + high-risk products + feedback |
| `/store/dashboard/settings` | Store profile + widget appearance + API keys |
| `/docs` | Install guide + snippet reference |
| `/docs/widget-demo` | Live widget demo (Shadow DOM on fake PDP) |

## Server subsystem boundaries (apps/hub/src/server/)

| Dir | Subsystem |
|---|---|
| `auth/` | S1 — Identity & Access |
| `profile/` | S2 — Shopper Profile |
| `store/` | S3 — Store & Integration |
| `product-data/` | S4 — Product Data |
| `scoring/` | S5 — Scoring Engine |
| `telemetry/` | S7 — Telemetry & Insights |
| `security/` | S8 — Platform Security |

## Widget subsystem (apps/widget/src/)

| Dir | Responsibility |
|---|---|
| `loader/` | Script loader bootstrap |
| `detector/` | Product page detection |
| `extractors/` | Data extraction (JSON-LD, selectors, fallback) |
| `renderer/` | Shadow DOM widget UI |
| `theme/` | Theme modes (auto/light/dark/brand) |
| `api/` | API client for /api/score, events, feedback |
