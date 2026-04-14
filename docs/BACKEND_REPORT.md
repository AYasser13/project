# Z-Mall Backend Report

## 1. Introduction

The backend in Z-Mall is the main link between the Hub application, the store widget, and the database. It handles account access, stores user profile data, keeps store integration settings, prepares product data for scoring, and returns the score result that the widget can show on a product page.

In this project, the backend lives inside the Hub app. The API layer is under `apps/hub/src/app/api/`, the server-side logic is under `apps/hub/src/server/`, and the database schema is defined in `apps/hub/prisma/schema.prisma`. This keeps the backend close to the frontend while still giving each part of the system a clear role.

## 2. Backend Responsibilities

### Authentication

Authentication is handled through the routes in `apps/hub/src/app/api/auth/` and the helper modules in `apps/hub/src/server/auth/`. A user can sign up, log in, log out, and request the current session user. Passwords are hashed before storage, and the session is stored in a secure cookie.

### Profile and measurements

The profile part stores the shopper's size fingerprint. This is done through `apps/hub/src/app/api/profile/measurements/route.ts` and `apps/hub/src/app/api/profile/me/route.ts`. The backend only saves derived data such as ratios, body shape class, confidence, and optional skin tone. No image or video is stored.

### Store management

Store-related work is grouped under `apps/hub/src/app/api/store/`. These routes allow an authenticated store owner to create a store, fetch store data, update allowed domains, and save integration settings such as selectors and theme preferences. Supporting logic is in `apps/hub/src/server/store/keys.ts` and `apps/hub/src/server/db/errors.ts`.

### Product processing

Before a product can be scored, it needs to be cleaned and converted into a consistent structure. That work is handled in `apps/hub/src/server/product-data/normalize.ts`. It turns raw product input into normalized fields such as category, sizes, colors, fit keywords, and material tags.

### Scoring system

The scoring step is implemented in `apps/hub/src/server/scoring/engine.ts` and exposed through `apps/hub/src/app/api/score/route.ts`. It takes normalized product data and, when available, the shopper's fingerprint. It returns fit, risk, match, and final scores, along with a size recommendation and short explanations.

## 3. Technologies Used

- `Next.js` route handlers are used for the backend endpoints in `apps/hub/src/app/api/`.
- `Prisma` is used as the database layer through `apps/hub/src/server/db/client.ts`.
- `PostgreSQL` is the database defined in `apps/hub/prisma/schema.prisma`.
- `jose` is used for signing and verifying JWT tokens in `apps/hub/src/server/auth/jwt.ts`.
- `bcryptjs` is used for password hashing in `apps/hub/src/server/auth/password.ts`.
- `Zod` is used for request validation through shared contracts imported into the route handlers.
- `Next.js cookies()` is used to manage the session cookie in `apps/hub/src/server/auth/jwt.ts`.

These choices fit the project well because the backend does not need a separate service yet. The API, server logic, and data access layer are small enough to stay in one application without becoming hard to manage.

## 4. API Structure

The backend APIs are grouped by purpose. Each feature has its own folder, and each folder contains one or more `route.ts` files. This makes the API easy to scan and easy to extend later.

### Auth routes

Located in `apps/hub/src/app/api/auth/`.

- `POST /api/auth/signup` creates a new account and starts a session.
- `POST /api/auth/login` verifies credentials and starts a session.
- `POST /api/auth/logout` clears the session cookie.
- `GET /api/auth/me` returns the current logged-in user.

### Profile routes

Located in `apps/hub/src/app/api/profile/`.

- `POST /api/profile/measurements` saves the shopper's derived profile data.
- `GET /api/profile/me` returns the stored profile for the current user.

### Store routes

Located in `apps/hub/src/app/api/store/`.

- `POST /api/store/create` creates the store record for the authenticated owner.
- `GET /api/store/me` returns the store with domains and integration settings.
- `POST /api/store/domains` replaces the store's allowed domains.
- `POST /api/store/integration-settings` saves selectors, theme, and placement settings.

### Score route

Located in `apps/hub/src/app/api/score/route.ts`.

- `POST /api/score` receives raw product data, normalizes it, loads the shopper fingerprint if available, and returns the scoring result.

Overall, the API structure is simple and consistent. The routes mostly do four things: read JSON, validate it, call the needed server helpers, and return JSON.

## 5. Core Backend Modules

### Auth system

The auth system is split into small modules.

- `apps/hub/src/server/auth/password.ts` handles password hashing and password checks using bcrypt.
- `apps/hub/src/server/auth/jwt.ts` signs and verifies JWT tokens and also writes or clears the cookie.
- `apps/hub/src/server/auth/session.ts` reads the cookie, verifies the token, and loads the user from the database.

This separation makes the auth code easy to follow. The route handlers do not contain cryptography logic directly. They call these helpers instead.

### Session handling

Sessions are stored in a cookie named `zmall_session` in `apps/hub/src/server/auth/jwt.ts`. The cookie is `httpOnly`, uses `sameSite: "lax"`, and becomes `secure` in production. The token stores the user id and email. On each protected request, the backend reads this cookie and resolves it into a real user.

### Database layer

The database layer is centered around `apps/hub/src/server/db/client.ts`, which creates a shared Prisma client. This avoids repeated client creation during development. There is also `apps/hub/src/server/db/errors.ts`, which catches common Prisma table errors and turns them into safe API responses instead of raw crashes.

### Product normalization

Product normalization is handled in `apps/hub/src/server/product-data/normalize.ts`. This module takes raw product payload data and makes it easier for the scoring engine to work with. It normalizes category names, sorts and cleans sizes, extracts fit-related words, and tags materials. This step is important because store pages rarely use the same format.

### Scoring engine

The scoring engine is implemented in `apps/hub/src/server/scoring/engine.ts`. It uses simple deterministic rules. It does not depend on a machine learning model. The logic is split into fit score, risk score, match score, and final score.

The engine also tries to recommend a size when enough data is available. If the shopper has no saved fingerprint, the route still returns a result, but the risk goes up and the size recommendation may be missing. This makes the API more practical because the widget can still respond even when user data is incomplete.

## 6. Data Flow

The main scoring flow works as follows:

1. The widget sends raw product data to `POST /api/score` in `apps/hub/src/app/api/score/route.ts`.
2. The route validates the payload using the shared `RawProductPayload` contract.
3. The route passes the product data to `normalizeProduct()` in `apps/hub/src/server/product-data/normalize.ts`.
4. The backend checks whether the shopper is logged in by calling `getCurrentUser()` from `apps/hub/src/server/auth/session.ts`.
5. If a session exists, the backend loads the shopper's `BodyProfile` from Prisma.
6. The normalized product data and optional fingerprint are passed to `computeScore()` in `apps/hub/src/server/scoring/engine.ts`.
7. The engine returns fit, risk, match, final score, recommended size, confidence, and explanation lines.
8. The route adds `response_time_ms` and sends the result back as JSON.

This flow is short and clear. The route acts as the coordinator, while the actual work is divided between validation, normalization, database access, and scoring.

## 7. Database Design

The database schema is defined in `apps/hub/prisma/schema.prisma`. At the moment, it contains five main models.

### User

`User` stores account information: id, email, name, password hash, and timestamps. A user may also have one body profile and one store.

### BodyProfile

`BodyProfile` stores the shopper's derived measurement data. It belongs to one user through `userId`. This model keeps the measurement JSON, body shape class, confidence value, and optional skin tone.

### Store

`Store` belongs to one user through `ownerId`. It stores the store name and a public key used for integration. One store can have many domains and one integration settings record.

### StoreDomain

`StoreDomain` stores the list of approved domains for a store. A store can have many domain entries, but the pair `(storeId, domain)` must be unique.

### StoreIntegrationSettings

`StoreIntegrationSettings` stores the selectors and widget display settings for one store. It includes fields like URL pattern, title selector, price selector, size selector, color selector, theme, and placement.

### Relationship summary

- One `User` can have one `BodyProfile`.
- One `User` can own one `Store`.
- One `Store` can have many `StoreDomain` records.
- One `Store` can have one `StoreIntegrationSettings` record.

The model design is simple and practical. It keeps shopper data and store data separate while still making ownership easy to follow.

## 8. System Design Approach

### Separation of concerns

The backend follows a clear split between route handlers, server logic, and database access.

- API routes are in `apps/hub/src/app/api/`
- Core backend logic is in `apps/hub/src/server/`
- Database structure is in `apps/hub/prisma/schema.prisma`

Because of this, each file has a clear purpose. The route handlers stay short, and logic such as authentication, normalization, and scoring is placed in reusable modules.

### Deterministic scoring

The scoring engine is rule-based. This is a good fit for the current stage of the project because the result is predictable and easier to explain. It also keeps the backend lighter and easier to test.

### Shared contracts

The route handlers rely on shared Zod contracts instead of defining request shapes inline. This helps keep frontend and backend in sync. Even though the shared package is outside the main backend folders, the backend uses it heavily for input validation and response discipline.

## 9. Current Status

### Fully implemented

- Auth routes in `apps/hub/src/app/api/auth/`
- Profile routes in `apps/hub/src/app/api/profile/`
- Store routes in `apps/hub/src/app/api/store/`
- Score route in `apps/hub/src/app/api/score/route.ts`
- JWT cookie auth in `apps/hub/src/server/auth/`
- Prisma database client in `apps/hub/src/server/db/client.ts`
- Product normalization in `apps/hub/src/server/product-data/normalize.ts`
- Deterministic scoring in `apps/hub/src/server/scoring/engine.ts`
- Prisma models for user, body profile, store, domain, and integration settings in `apps/hub/prisma/schema.prisma`

### Missing or still incomplete

- S7 telemetry is not implemented yet. There are no backend endpoints for events, feedback, or analytics summary.
- S8 security work is not implemented yet. There is no full CORS policy, no rate limiting, and no domain enforcement middleware in the backend.
- Automated tests are not implemented yet for the backend modules.
- Prisma migration files are not committed yet. The project currently depends on schema push instead of tracked migrations.

So the backend already covers the core application flow, but some production-facing concerns are still missing.

## 10. Challenges

### Real-time scoring

The score endpoint has to respond quickly because it is called by the widget on a product page. That means the backend cannot do heavy processing or deep page analysis. The current design solves this by keeping normalization and scoring as small, focused functions.

### Data normalization

Store product pages are inconsistent. Sizes, titles, material text, and categories often come in different formats. Because of that, the normalization layer is one of the most important parts of the backend. If this step is weak, the score quality drops immediately.

### Keeping the system clean

As the project grows, it would be easy to mix route logic, database logic, and scoring logic in the same place. The current structure avoids that. Auth, store management, normalization, and scoring each have their own area. This makes the code easier to extend and easier to debug.

### Scalability

The current backend is suitable for the present project size, but future work will need stronger production support. Telemetry, security controls, tests, and migrations will become more important once the system is used by more stores and more shoppers.

## 11. Conclusion

The backend of Z-Mall is in a good state for the current phase of the project. It already supports authentication, shopper profile storage, store setup, and scoring. The code is organized in a sensible way, and the main backend flow is easy to follow from route to database.

The next step is not to redesign it, but to finish the missing layers around it: telemetry, stronger security rules, tests, and proper migration history. With those parts added, the backend would be much closer to production readiness.
