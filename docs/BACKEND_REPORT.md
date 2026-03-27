# Z-Mall Backend Report

> Reporting only. All paths are relative to repo root. "Widget" below refers to the store-installed script runtime, not a Chrome extension, per `docs/SYSTEM_SPEC.txt`.

## 1) Backend Summary

### Implemented now

- The Hub backend currently exposes six implemented API routes under `apps/hub/src/app/api/`: `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/profile/measurements`, and `GET /api/profile/me`.
- Email/password authentication is implemented with bcrypt hashing in `apps/hub/src/server/auth/password.ts` and JWT session cookies in `apps/hub/src/server/auth/jwt.ts`.
- Session lookup is centralized in `apps/hub/src/server/auth/session.ts`, which resolves the cookie, verifies the JWT, and loads the user from Prisma via `apps/hub/src/server/db/client.ts`.
- Route protection exists for shopper pages `/onboarding/camera` and `/profile` in `apps/hub/src/middleware.ts`; unauthenticated requests are redirected to `/auth/login?redirect=...`.
- The backend persists users and size fingerprints in PostgreSQL through Prisma models defined in `apps/hub/prisma/schema.prisma`.
- The shopper measurement save flow is implemented in `apps/hub/src/app/api/profile/measurements/route.ts`, which validates the payload with `MeasurementsPayload` from `packages/shared/src/contracts/profile.ts` and upserts `BodyProfile`.
- The shopper profile fetch flow is implemented in `apps/hub/src/app/api/profile/me/route.ts`, returning the authenticated user plus the saved `body_profile` record when present.
- Environment validation is implemented in `apps/hub/src/env.ts`, which requires `POSTGRES_URL` and `AUTH_SECRET`.
- Shared backend request/response contracts currently live in `packages/shared/src/contracts/auth.ts` and `packages/shared/src/contracts/profile.ts`, re-exported from `packages/shared/src/index.ts`.

### Planned in `docs/SYSTEM_SPEC.txt` but not implemented yet

- Store & integration APIs from S3 are Not implemented yet: `POST /api/store/create`, `GET /api/store/me`, `POST /api/store/domains`, and `POST /api/store/integration-settings` are mandated in `docs/SYSTEM_SPEC.txt`.
- Product normalization and scoring from S4/S5 are Not implemented yet: `POST /api/score` and its typed product normalization flow are required by `docs/SYSTEM_SPEC.txt`.
- Telemetry and analytics from S7 are Not implemented yet: `POST /api/events`, `POST /api/feedback`, and `GET /api/analytics/summary` are required by `docs/SYSTEM_SPEC.txt`.
- Platform security controls from S8 are only partially present; dynamic CORS, store domain allowlists, and rate limiting are required by `docs/SYSTEM_SPEC.txt` but are Not implemented yet in backend code.
- Widget API client code for calling the Hub is Not implemented yet; `apps/widget/src/api/` is empty and `apps/widget/src/index.ts` exports renderer utilities only.

## 2) Backend Architecture & Subsystem Boundaries

The fixed subsystem split comes from `docs/SYSTEM_SPEC.txt`. In the current repo, S1 and S2 have real backend code. S3, S4, S5, S7, and S8 mostly exist as planned boundaries only.

### S1) Identity & Access

Owns signup/login/logout, JWT session cookies, session lookup, and `/api/auth/me`.

Key files/folders:

- `apps/hub/src/app/api/auth/signup/route.ts`
- `apps/hub/src/app/api/auth/login/route.ts`
- `apps/hub/src/app/api/auth/logout/route.ts`
- `apps/hub/src/app/api/auth/me/route.ts`
- `apps/hub/src/server/auth/jwt.ts`
- `apps/hub/src/server/auth/password.ts`
- `apps/hub/src/server/auth/session.ts`
- `apps/hub/src/middleware.ts`

### S2) Shopper Profile

Owns size fingerprint persistence, authenticated profile fetch, and the measurement contract consumed by `/api/profile/measurements`.

Key files/folders:

- `apps/hub/src/app/api/profile/measurements/route.ts`
- `apps/hub/src/app/api/profile/me/route.ts`
- `apps/hub/prisma/schema.prisma`
- `packages/shared/src/contracts/profile.ts`
- `apps/hub/src/app/onboarding/camera/_components/camera-capture.tsx`
- `apps/hub/src/app/onboarding/camera/_lib/measurements.ts`
- `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts`
- `apps/hub/src/app/profile/page.tsx`

### S3) Store & Integration

Should own store creation, allowed domains, integration settings, snippet generation, and store dashboard server logic. Not implemented yet per `docs/SYSTEM_SPEC.txt`.

Key files/folders:

- `apps/hub/src/server/store/`
- `apps/hub/src/app/store/dashboard/`
- `apps/hub/src/app/store/signup/`

### S4) Product Data

Should own widget payload normalization, size-chart parsing, and typed product feature generation. Not implemented yet per `docs/SYSTEM_SPEC.txt`.

Key files/folders:

- `apps/hub/src/server/product-data/`
- `apps/widget/src/extractors/`

### S5) Scoring

Should own deterministic fit/risk/match/final scoring and `/api/score`. Not implemented yet per `docs/SYSTEM_SPEC.txt`.

Key files/folders:

- `apps/hub/src/server/scoring/`
- `apps/widget/src/api/`

### S7) Telemetry & Insights

Should own event ingestion, shopper feedback capture, and analytics summary endpoints. Not implemented yet per `docs/SYSTEM_SPEC.txt`.

Key files/folders:

- `apps/hub/src/server/telemetry/`
- `apps/hub/src/app/store/dashboard/analytics/`

### S8) Platform Security & Governance

Should own CORS, origin enforcement, rate limiting, safe logging, and store-domain allowlisting. The repo currently has shopper-page auth middleware only; the broader store/widget controls are Not implemented yet.

Key files/folders:

- `apps/hub/src/server/security/`
- `apps/hub/src/middleware.ts`
- `apps/hub/src/env.ts`

## 3) API Surface (Endpoints)

### Implemented endpoints

#### `POST /api/auth/signup`

- Purpose: Create a shopper account and immediately establish a session.
- Auth required: No.
- Request shape: `{ name, email, password }`, validated with `SignupRequest` from `packages/shared/src/contracts/auth.ts`.
- Response shape:
  - Success: `{ user: { id, email, name, createdAt } }`
  - Failure: `{ error: string }`
- Validation method: Zod `safeParse` using shared contract.
- Handler file: `apps/hub/src/app/api/auth/signup/route.ts`

#### `POST /api/auth/login`

- Purpose: Verify credentials and establish a session.
- Auth required: No.
- Request shape: `{ email, password }`, validated with `LoginRequest` from `packages/shared/src/contracts/auth.ts`.
- Response shape:
  - Success: `{ user: { id, email, name, createdAt } }`
  - Failure: `{ error: string }`
- Validation method: Zod `safeParse` using shared contract.
- Handler file: `apps/hub/src/app/api/auth/login/route.ts`

#### `POST /api/auth/logout`

- Purpose: Clear the session cookie.
- Auth required: No; the handler clears the cookie unconditionally.
- Request shape: No request body.
- Response shape: `{ ok: true }`
- Validation method: None needed; no request payload.
- Handler file: `apps/hub/src/app/api/auth/logout/route.ts`

#### `GET /api/auth/me`

- Purpose: Return the current authenticated user from the session.
- Auth required: Yes.
- Request shape: No request body.
- Response shape:
  - Success: `{ user: { id, email, name, createdAt } }`
  - Failure: `{ error: "Not authenticated" }`
- Validation method: No body validation; auth/session guard via `getCurrentUser()` in `apps/hub/src/server/auth/session.ts`.
- Handler file: `apps/hub/src/app/api/auth/me/route.ts`

#### `POST /api/profile/measurements`

- Purpose: Persist the shopper's derived size fingerprint.
- Auth required: Yes.
- Request shape: `{ pose_measurements, body_shape_class, measurement_confidence, skin_tone, no_image_saved }`, validated with `MeasurementsPayload` from `packages/shared/src/contracts/profile.ts`.
- Response shape:
  - Success: `{ id, body_shape_class, measurement_confidence, pose_measurements, skin_tone, created_at, updated_at }`
  - Failure: `{ error: string }`
- Validation method: Zod `safeParse` using shared contract.
- Handler file: `apps/hub/src/app/api/profile/measurements/route.ts`

#### `GET /api/profile/me`

- Purpose: Return the authenticated shopper and any saved size fingerprint.
- Auth required: Yes.
- Request shape: No request body.
- Response shape:
  - Success: `{ user, body_profile }`, where `body_profile` is either a record or `null`
  - Failure: `{ error: "Not authenticated" }`
- Validation method: No body validation; auth/session guard via `getCurrentUser()` in `apps/hub/src/server/auth/session.ts`.
- Handler file: `apps/hub/src/app/api/profile/me/route.ts`

### Mandatory endpoints from `docs/SYSTEM_SPEC.txt` that are missing

- Not implemented yet: `POST /api/store/create`
- Not implemented yet: `GET /api/store/me`
- Not implemented yet: `POST /api/store/domains`
- Not implemented yet: `POST /api/store/integration-settings`
- Not implemented yet: `POST /api/score`
- Not implemented yet: `POST /api/events`
- Not implemented yet: `POST /api/feedback`
- Not implemented yet: `GET /api/analytics/summary`

## 4) Auth & Session Mechanism (S1)

Signup/login/logout/me are implemented end-to-end across `apps/hub/src/app/api/auth/*` and `apps/hub/src/server/auth/*`.

- Password hashing: `apps/hub/src/server/auth/password.ts` uses `bcryptjs` with `SALT_ROUNDS = 12`.
- Signup flow:
  - `apps/hub/src/app/api/auth/signup/route.ts` parses JSON, validates with `SignupRequest`, checks for duplicate email via Prisma, hashes the password, creates the user, signs a JWT, and sets the session cookie.
- Login flow:
  - `apps/hub/src/app/api/auth/login/route.ts` parses JSON, validates with `LoginRequest`, loads the user by email, verifies the bcrypt hash, signs a JWT, and sets the session cookie.
- Logout flow:
  - `apps/hub/src/app/api/auth/logout/route.ts` calls `clearSessionCookie()` from `apps/hub/src/server/auth/jwt.ts` and returns `{ ok: true }`.
- Me flow:
  - `apps/hub/src/app/api/auth/me/route.ts` calls `getCurrentUser()` from `apps/hub/src/server/auth/session.ts`; if the session is invalid or absent it returns `401`.

Session creation and verification:

- JWT creation lives in `apps/hub/src/server/auth/jwt.ts` in `signToken(payload)`.
- JWT verification lives in `apps/hub/src/server/auth/jwt.ts` in `verifyToken(token)`.
- Cookie write/clear helpers live in `apps/hub/src/server/auth/jwt.ts` as `setSessionCookie()` and `clearSessionCookie()`.
- Session resolution lives in `apps/hub/src/server/auth/session.ts` in `getCurrentUser()`.

JWT and cookie details:

- Claims currently written: `sub` and `email` in `apps/hub/src/server/auth/jwt.ts`.
- Expiry: 7 days via `MAX_AGE_SECONDS = 7 * 24 * 60 * 60` in `apps/hub/src/server/auth/jwt.ts`.
- Cookie name: `zmall_session` in both `apps/hub/src/server/auth/jwt.ts` and `apps/hub/src/middleware.ts`.
- Cookie settings: `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `maxAge: 7 days`, and `secure` only in production, all in `apps/hub/src/server/auth/jwt.ts`.

Route protection:

- Middleware-based shopper-page protection is implemented in `apps/hub/src/middleware.ts` for `/onboarding/camera` and `/profile`.
- Server-side auth guards are also used inside protected API handlers via `getCurrentUser()` in:
  - `apps/hub/src/app/api/auth/me/route.ts`
  - `apps/hub/src/app/api/profile/measurements/route.ts`
  - `apps/hub/src/app/api/profile/me/route.ts`

## 5) Shopper Profile + Size Fingerprint (S2)

The implemented S2 backend persists derived numeric measurement data only; it does not persist images or video.

- The shared request contract for saving measurements is `MeasurementsPayload` in `packages/shared/src/contracts/profile.ts`.
- `MeasurementsPayload` requires:
  - `pose_measurements`
  - `body_shape_class`
  - `measurement_confidence`
  - `skin_tone` or `null`
  - `no_image_saved: true`
- `apps/hub/src/app/api/profile/measurements/route.ts` authenticates the user with `getCurrentUser()`, validates the request with `MeasurementsPayload.safeParse()`, and upserts `BodyProfile` in Prisma.
- The stored fields are derived-only values from `apps/hub/prisma/schema.prisma`: `measurementsJson`, `bodyShapeClass`, `measurementConfidence`, and optional `skinTone`.
- `apps/hub/src/app/api/profile/me/route.ts` returns the authenticated user and the stored `body_profile` object or `null`.
- Confidence is carried through as `measurement_confidence` in the API contract `packages/shared/src/contracts/profile.ts` and stored as `measurementConfidence` in `apps/hub/prisma/schema.prisma`.
- Optional skin tone is supported as coarse derived data only:
  - contract: `packages/shared/src/contracts/profile.ts`
  - client-side derivation: `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts`
  - storage field: `skinTone` in `apps/hub/prisma/schema.prisma`

Privacy enforcement in the current implementation:

- The backend contract explicitly requires `no_image_saved: true` in `packages/shared/src/contracts/profile.ts`.
- The client-side measurement logic states that only unitless ratios are derived in `apps/hub/src/app/onboarding/camera/_lib/measurements.ts`.
- The client-side skin tone helper uses a temporary offscreen canvas and discards it immediately in `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts`.
- The camera capture POST body sends only derived fields to `/api/profile/measurements` in `apps/hub/src/app/onboarding/camera/_components/camera-capture.tsx`.

How the profile UI reads and displays saved data:

- The shopper profile page is `apps/hub/src/app/profile/page.tsx`.
- That page loads the session user with `getCurrentUser()`, reads `prisma.bodyProfile.findUnique({ where: { userId } })`, and renders body shape, confidence, ratios, optional skin tone, and a recalibration CTA.

## 6) Database & Prisma

Current Prisma models in `apps/hub/prisma/schema.prisma`:

- `User`
  - Fields: `id`, `email`, `name`, `passwordHash`, `createdAt`, `updatedAt`
  - Relation: optional one-to-one `bodyProfile`
  - Table mapping: `@@map("users")`
- `BodyProfile`
  - Fields: `id`, `userId`, `measurementsJson`, `bodyShapeClass`, `measurementConfidence`, `skinTone`, `createdAt`, `updatedAt`
  - Relation: required `user` back to `User`, with `onDelete: Cascade`
  - Table mapping: `@@map("body_profiles")`

Current relation summary:

- One `User` can have zero or one `BodyProfile` via `User.bodyProfile` and `BodyProfile.userId @unique` in `apps/hub/prisma/schema.prisma`.

Environment variables required now:

- `POSTGRES_URL`
  - Validated in `apps/hub/src/env.ts`
  - Used by Prisma datasource in `apps/hub/prisma/schema.prisma`
- `AUTH_SECRET`
  - Validated in `apps/hub/src/env.ts`
  - Used by JWT and middleware in `apps/hub/src/server/auth/jwt.ts` and `apps/hub/src/middleware.ts`
- `NODE_ENV`
  - Defaulted/validated in `apps/hub/src/env.ts`
  - Used for cookie `secure` behavior in `apps/hub/src/server/auth/jwt.ts`

Database initialization and scripts:

- Prisma client initialization: `apps/hub/src/server/db/client.ts`
- Hub package scripts: `apps/hub/package.json`
  - `db:push`: `pnpm with-env prisma db push`
  - `db:migrate`: `pnpm with-env prisma migrate dev`
  - `db:studio`: `pnpm with-env prisma studio`
  - `with-env`: `dotenv -e ../../.env --`
- Root scripts: `package.json`
  - `dev:hub`: `turbo watch dev -F @zmall/hub...`
  - `build`: `turbo run build`
  - `typecheck`: `turbo run typecheck`

Migrations:

- Not implemented yet as committed migration files. `apps/hub/prisma/` currently contains `schema.prisma` only; no migration directory exists.

## 7) Validation, Contracts, Error Handling

Where Zod schemas live:

- Shared auth contracts: `packages/shared/src/contracts/auth.ts`
- Shared profile contracts: `packages/shared/src/contracts/profile.ts`
- Shared barrel exports: `packages/shared/src/index.ts`
- Environment validation: `apps/hub/src/env.ts`

Current validation approach:

- Request body validation is implemented with shared Zod contracts in:
  - `apps/hub/src/app/api/auth/signup/route.ts`
  - `apps/hub/src/app/api/auth/login/route.ts`
  - `apps/hub/src/app/api/profile/measurements/route.ts`
- GET handlers with no request body use auth/session checks instead of body parsing:
  - `apps/hub/src/app/api/auth/me/route.ts`
  - `apps/hub/src/app/api/profile/me/route.ts`
- `POST /api/auth/logout` does not validate a body because none is used in `apps/hub/src/app/api/auth/logout/route.ts`.

Current error response shape:

- The standard backend error field in implemented handlers is `error`, for example:
  - `apps/hub/src/app/api/auth/signup/route.ts`
  - `apps/hub/src/app/api/auth/login/route.ts`
  - `apps/hub/src/app/api/auth/me/route.ts`
  - `apps/hub/src/app/api/profile/measurements/route.ts`
  - `apps/hub/src/app/api/profile/me/route.ts`
- `message` is not used by current backend route handlers.
- Success responses are route-specific and not yet normalized under a shared response envelope.

How the backend currently avoids breaking changes:

- The project uses shared contracts in `packages/shared/src/contracts/*` and re-exports them via `packages/shared/src/index.ts`.
- Implemented auth and profile handlers import contracts from `@zmall/shared` instead of redefining local request schemas.
- The system rule that contracts are shared across subsystems is documented in `docs/SYSTEM_SPEC.txt`, but there is not yet a broader versioning or compatibility layer beyond the shared Zod modules.

## 8) Security & Privacy Controls

| Control | Status | Code / Spec Reference | Notes |
|---|---|---|---|
| HttpOnly JWT session cookie | Implemented | `apps/hub/src/server/auth/jwt.ts`, `docs/SYSTEM_SPEC.txt` | Cookie is `httpOnly`, `sameSite: "lax"`, `path: "/"`, production-secure. |
| Password hashing with bcrypt | Implemented | `apps/hub/src/server/auth/password.ts`, `docs/SYSTEM_SPEC.txt` | Uses `bcryptjs` with 12 salt rounds. |
| Shopper route auth middleware | Implemented | `apps/hub/src/middleware.ts` | Protects `/onboarding/camera` and `/profile` only. |
| API auth guards on protected routes | Implemented | `apps/hub/src/server/auth/session.ts`, `apps/hub/src/app/api/profile/*`, `apps/hub/src/app/api/auth/me/route.ts` | Uses cookie -> JWT -> DB lookup. |
| No camera media stored/uploaded | Implemented | `packages/shared/src/contracts/profile.ts`, `apps/hub/src/app/onboarding/camera/_lib/measurements.ts`, `apps/hub/src/app/onboarding/camera/_lib/skin-tone.ts`, `apps/hub/src/app/onboarding/camera/_components/camera-capture.tsx`, `docs/SYSTEM_SPEC.txt` | Current S2 flow sends derived data only. |
| CORS policy for widget/backend calls | Missing | `docs/SYSTEM_SPEC.txt` | No CORS or origin middleware exists in current backend code. |
| Store domain allowlist enforcement | Missing | `docs/SYSTEM_SPEC.txt`, planned under S3/S8 | No store/domain backend models or checks exist yet. |
| Rate limiting | Missing | `docs/SYSTEM_SPEC.txt` | No rate limiting middleware or utility exists in `apps/hub/src/server/security/`. |
| No secrets in widget | Implemented for current code scope; planned model incomplete | `apps/widget/src/index.ts`, `docs/SYSTEM_SPEC.txt` | Current widget runtime exports only renderer helpers and no secrets. The planned `store_id + public_key` snippet flow is Not implemented yet. |
| No tokens in URLs | Implemented for current auth flow | `apps/hub/src/server/auth/jwt.ts`, `apps/hub/src/middleware.ts`, `docs/SYSTEM_SPEC.txt` | Session is cookie-based; middleware uses query `redirect`, not tokens. |

## 9) Widget ↔ Backend Communication (How the widget talks to the Hub)

### Intended flow per `docs/SYSTEM_SPEC.txt`

The planned widget runtime flow in the spec is:

- A store installs a `<script>` snippet containing `store_id` and `public_key`; this is defined in `docs/SYSTEM_SPEC.txt`.
- The widget runtime loads on a PDP, extracts raw product data, and sends that payload to `POST /api/score`; this belongs to S4/S5/S6 in `docs/SYSTEM_SPEC.txt`.
- The widget then renders returned scores and recommendations.
- The widget also sends telemetry and shopper feedback to `POST /api/events` and `POST /api/feedback`, as defined in `docs/SYSTEM_SPEC.txt`.

### What exists in code today

- Implemented:
  - `apps/widget/src/index.ts` exports only renderer-facing utilities: `mountWidget`, `buildWidgetHTML`, and `WIDGET_CSS`.
  - The local demo widget is rendered without backend calls in `apps/hub/src/app/docs/widget-demo/widget-embed.tsx`.
- Placeholder / missing:
  - `apps/widget/src/api/` has no files, so no widget API client is implemented yet.
  - There is no `POST /api/score` handler in `apps/hub/src/app/api/`.
  - There are no `POST /api/events` or `POST /api/feedback` handlers in `apps/hub/src/app/api/`.
  - There is no store snippet generator or public-key/store-id plumbing in backend code.

### Implemented vs placeholder comparison

- Snippet provides `store_id + public_key`: Not implemented yet. Planned in `docs/SYSTEM_SPEC.txt`.
- Widget extracts product payload: Not implemented yet as backend-connected flow. Extraction directories exist conceptually under `apps/widget/src/extractors/`, but no backend client code exists.
- Widget POSTs scoring request to Hub: Not implemented yet. `apps/widget/src/api/` is empty and `/api/score` does not exist.
- Hub returns scores: Not implemented yet. No scoring subsystem code exists in `apps/hub/src/server/scoring/` and no score route exists under `apps/hub/src/app/api/`.
- Widget posts events/feedback: Not implemented yet. No widget client files in `apps/widget/src/api/` and no backend handlers for `/api/events` or `/api/feedback`.
- Widget renders isolated UI: Implemented locally for demo/renderer only via `apps/widget/src/index.ts` and `apps/hub/src/app/docs/widget-demo/widget-embed.tsx`.

### PDP visit sequence diagram

```text
Shopper opens product page
  -> Widget script loads
  -> Widget extracts product payload
  -> Widget POSTs payload to Hub /api/score
  -> Hub returns fit/risk/match/final scores
  -> Widget renders scores in Shadow DOM
  -> Widget POSTs events/feedback to /api/events and /api/feedback
```

Current code status for the above diagram: only the rendering side is present locally; the extraction, scoring request, score response, events, and feedback network steps are Not implemented yet.

## 10) How to Run Backend Locally (for developers)

Minimal local steps, based on `README.md`, `package.json`, and `apps/hub/package.json`:

1. Install dependencies from repo root:
   - `pnpm install`
2. Create env file from root example:
   - `cp .env.example .env`
   - Set `POSTGRES_URL` and `AUTH_SECRET` as described in `README.md` and validated in `apps/hub/src/env.ts`
3. Push the Prisma schema:
   - `pnpm -F @zmall/hub db:push`
4. Run the Hub dev server from root:
   - `pnpm dev:hub`

Useful existing commands:

- Root:
  - `pnpm build`
  - `pnpm typecheck`
  - `pnpm dev:hub`
- Hub workspace:
  - `pnpm -F @zmall/hub db:push`
  - `pnpm -F @zmall/hub db:migrate`
  - `pnpm -F @zmall/hub db:studio`

## 11) Ownership Map (for a 7-person team)

| Area | Owner Role | Paths |
|---|---|---|
| Backend APIs | Backend engineer | `apps/hub/src/app/api/`, `README.md`, `docs/SYSTEM_SPEC.txt` |
| Auth | Auth/security engineer | `apps/hub/src/app/api/auth/`, `apps/hub/src/server/auth/`, `apps/hub/src/middleware.ts` |
| Profile | Shopper/profile engineer | `apps/hub/src/app/api/profile/`, `apps/hub/src/app/onboarding/camera/`, `apps/hub/src/app/profile/page.tsx` |
| Store/Scoring | Store platform engineer | `apps/hub/src/server/store/`, `apps/hub/src/server/product-data/`, `apps/hub/src/server/scoring/`, `apps/hub/src/app/store/` |
| DB/Prisma | Data/platform engineer | `apps/hub/prisma/schema.prisma`, `apps/hub/src/server/db/client.ts`, `apps/hub/src/env.ts`, `.env.example` |
| Widget API client | Widget runtime engineer | `apps/widget/src/api/`, `apps/widget/src/index.ts`, `apps/widget/src/renderer/`, `apps/hub/src/app/docs/widget-demo/widget-embed.tsx` |
| Shared Contracts | Type/contracts engineer | `packages/shared/src/contracts/`, `packages/shared/src/index.ts` |
| Docs | Tech lead / documentation owner | `README.md`, `docs/SYSTEM_SPEC.txt`, `docs/PROJECT_FILE_MAP.md`, `docs/frontend/` |
