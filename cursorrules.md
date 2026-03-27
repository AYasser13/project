SYSTEM SPEC (NON-NEGOTIABLE) — Z-Mall Hub + Store Widget (8-Subsystem Architecture)

You are editing/building ONE product named “Z-Mall”.
This document is the single source of truth. Follow it strictly. Do not hallucinate. Do not invent features.

0) Product Definition (Fixed)
- Z-Mall is a B2B service for fashion stores.
- Stores install a JavaScript widget via a <script> snippet (NOT a Chrome extension).
- Z-Mall shows shoppers fit-aware scoring on store product pages:
  Fit Score, Risk Score, Match Score, Final Score.
- The only legacy feature retained is camera-based sizing to create a user “Size Fingerprint”.
- Authentication is Email/Password (NOT Google auth).

1) System Decomposition (8 Subsystems — Fixed Boundaries)
All development must respect these subsystem boundaries. Subsystems communicate ONLY via shared contracts (Zod schemas) and service interfaces.

S1) Identity & Access (Auth + Sessions)
- Email/password signup/login/logout, JWT HttpOnly cookie sessions, /api/auth/me.

S2) Shopper Profile (Camera Sizing + Size Fingerprint)
- /onboarding/camera, /profile, measurement capture (client-side CV only), persistence of fingerprint.

S3) Store & Integration (B2B Portal + Snippet Generator)
- Store signup/dashboard, allowed domains, integration settings (URL patterns/selectors), snippet generator.

S4) Product Data (Extraction + Normalization)
- Converts raw product data from widget into normalized “ProductFeatures” (sizes/colors/category/material/keywords/units).
- Size chart parsing (HTML table/text → normalized chart) where possible.
- This subsystem must NOT score; it only normalizes.

S5) Scoring (Fit/Risk/Match/Final Engine)
- Deterministic, explainable scoring, caching, /api/score.
- Must not depend on DOM or UI. Consumes normalized ProductFeatures + user fingerprint and returns ScoreResponse.

S6) Widget Runtime (Loader + UI + Theming)
- loader.js, product page detection, data extraction (JSON-LD → selectors → fallback), calls /api/score, renders widget UI (Shadow DOM), theme modes.

S7) Telemetry & Insights (Events + Analytics)
- /api/events, /api/feedback, /api/analytics/summary.
- Provides store KPIs and score distributions.

S8) Platform Security & Governance
- Dynamic CORS per store domain allowlist, origin enforcement, rate limiting per store, safe logging.
- Cross-cutting middleware/utilities; never embedded as secrets in widget.

2) Components (Fixed)
A) Z-Mall Hub (Web App + API + DB)
- Shopper: auth, camera sizing, profile.
- Store owner: onboarding, snippet generator, analytics.
- API: auth, profile, store config, score, events/feedback, analytics.
- DB: users, size fingerprint, stores, events, interactions/scores, integration settings.

B) Store Widget (Script Snippet)
- Installed by store owner as a script tag on their website.
- Detects product pages, extracts product data, calls Z-Mall scoring API, renders widget UI.
- Must be style-isolated (Shadow DOM recommended) and must not break the store site.

3) Hard Constraints (Never violate)
3.1 Privacy (Camera)
- NEVER store or upload camera frames/images/video/audio.
- CV processing is client-side only.
- Store ONLY derived numeric features + confidence and (optional) coarse skin tone label.
- Never put tokens or sensitive data in URLs.

3.2 Security (Store + User)
- Passwords must be hashed with bcrypt (or equivalent).
- Web sessions use JWT stored in HttpOnly cookies.
- Widget must NOT use any secret in the browser.
- Store snippet contains only store_id + public_key (public is fine).
- API must validate store domain allowlist + CORS + rate limiting per store.

3.3 Performance
- Widget must show results within <= 2 seconds end-to-end.
- /api/score must be optimized and may use caching (per user+product+store).
- Widget must render “Loading…” immediately.

3.4 Reliability
- Widget must never crash the store page.
- If scraping fails, send minimal payload (domain + product_url) and return a safe response with higher risk.
- If user is not logged in or has no size fingerprint, widget must show a clear CTA to login/complete sizing.

4) Allowed Scope (Do not add more)
- MVP includes deterministic scoring (no ML requirement).
- RAG / chat is FUTURE only and must not be implemented unless explicitly requested.

5) Mandatory Pages (Z-Mall Hub)
Shopper:
- /            (landing)
- /auth/signup
- /auth/login
- /onboarding/camera
- /profile
- /return      (redirect helper to store return_url)

Store owner:
- /store/signup
- /store/dashboard
- /store/dashboard/integration
- /store/dashboard/analytics
- /store/dashboard/settings

Docs:
- /docs (snippet install guide)

6) Mandatory API Endpoints (Do not rename)
Auth (S1):
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/logout
- GET  /api/auth/me

Shopper profile (S2):
- POST /api/profile/measurements
- GET  /api/profile/me

Store & integration (S3):
- POST /api/store/create
- GET  /api/store/me
- POST /api/store/domains
- POST /api/store/integration-settings

Widget + scoring (S4 + S5 + S6):
- POST /api/score

Telemetry & analytics (S7):
- POST /api/events
- POST /api/feedback
- GET  /api/analytics/summary

Security (S8):
- Implemented as middleware/utilities; no public API endpoint required.

7) Data Contracts (Strict; validate with Zod; shared across subsystems)
All API inputs must be validated with Zod. Shared schemas must live in a shared contracts module and must be used by both server and widget.

7.1 Score request (from widget to /api/score) — RawProductPayload (S6 -> S4)
{
  "store_id": "string",
  "domain": "string",
  "product_url": "string",
  "product_id": "string|null",
  "title": "string|null",
  "brand": "string|null",
  "price": number|null,
  "currency": "string|null",
  "category": "string|null",
  "colors": ["string"]|null,
  "available_sizes": ["string"]|null,
  "material_text": "string|null",
  "description_text": "string|null",
  "size_chart_raw": "string|null",
  "images": ["string"]|null
}

7.2 Normalized product features — ProductFeatures (S4 output; internal contract, but strongly typed)
- Derived from RawProductPayload, normalized fields include:
  - normalized_category, normalized_colors, normalized_sizes
  - fit_keywords (true_to_size|runs_small|runs_large|oversized|slim|regular|relaxed)
  - material_tags (stretch|non_stretch|cotton|denim|wool|poly|elastane etc.)
  - size_chart (normalized table if parseable; else null)
This is internal but MUST be represented as a typed object and documented.

7.3 Score response (to widget) — ScoreResponse (S5 -> S6)
{
  "fit_score": 0-100,
  "risk_score": 0-100,
  "match_score": 0-100,
  "final_score": 0-100,
  "recommended_size": "string|null",
  "size_confidence": 0-100,
  "explanations": ["string", ...],
  "response_time_ms": number
}

7.4 Measurements (camera result) — MeasurementsPayload (S2)
{
  "pose_measurements": { "...": number },
  "body_shape_class": "athletic|rectangle|triangle|inverted_triangle|round|other",
  "measurement_confidence": 0.0-1.0,
  "skin_tone": { "avg_rgb":[number,number,number], "tone_category":"string" } | null,
  "no_image_saved": true
}

7.5 Events — EventPayload (S7)
{
  "store_id": "string",
  "event_type": "product_view|widget_shown|widget_click|feedback_submitted|purchase_reported",
  "product_url": "string",
  "metadata": { ...json... }
}

7.6 Feedback — FeedbackPayload (S7)
{
  "store_id": "string",
  "product_url": "string",
  "is_score_helpful": boolean,
  "purchased": boolean,
  "selected_size": "string|null",
  "fit_result": "too_small|ok|too_large|null",
  "notes": "string|null"
}

8) Deterministic Scoring (MVP; explainable) — S5
- Fit Score:
  - If size_chart_raw exists and is parseable (via S4): compare user size fingerprint (estimated measures/ratios) with chart; apply ease allowance by category and fit keywords.
  - If no size chart: heuristic based on available_sizes + fit keywords + user fit preference if stored; risk must increase.
- Risk Score:
  - Increases when: low measurement_confidence, missing size chart, missing sizes, ambiguous category/material.
- Match Score:
  - Based on category + colors + keyword tags from title/description/material.
  - Images are optional and MUST NOT be required for MVP.
- Final Score:
  - A weighted blend, e.g. final = 0.45*fit + 0.25*(100-risk) + 0.30*match.
- Always return 3–6 short explanation bullets. Never claim certainty when data is missing.

9) Widget Installation + Styling Rules — S6
- Snippet format (example):
  <script src="https://cdn.z-mall.com/widget/v1/loader.js"
          data-store-id="STORE_ID"
          data-public-key="PUBLIC_KEY"
          data-theme="auto"
          data-placement="pdp"></script>
- Widget must render inside Shadow DOM (preferred) or use strict CSS prefixing.
- Theme:
  - Default: clean white card, subtle border/shadow, orange accent for CTA.
  - Support data-theme: auto|light|dark|brand.
  - In brand mode, safely derive accent from meta theme-color if available; else fallback to default orange.
- Never override store CSS outside the widget.

10) Store Analytics (MVP Scope) — S7
- Provide actionable metrics:
  - widget impressions, clicks, latency
  - score distributions (fit/risk/final)
  - top products by impressions and by high risk
- Purchase tracking MVP:
  - allowed via user feedback and/or optional store “thank-you hook” event call (future extension, not required unless asked).

11) Engineering Rules (Global)
- TypeScript strict mode. Zod validation on every API endpoint.
- Shared contracts must be used by both Hub and Widget. No duplicated schemas.
- Never add new routes/endpoints/models without updating this document.
- If a required input is missing, handle gracefully and return a safe response (higher risk).
- If something is unknown, document assumptions in README; do not fabricate.

12) Execution Discipline (How you must work)
- Implement changes in small, verifiable steps, subsystem by subsystem.
- Do not cross subsystem boundaries.
- After each step: ensure code compiles and the feature works locally.
- Output must include: modified files list + run/verify commands.
- Do not change unrelated code. Do not remove camera sizing capability.

END OF SYSTEM SPEC