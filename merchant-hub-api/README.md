# Merchant Hub API

Express 5 + TypeScript + Neon PostgreSQL + Drizzle ORM + Zod. Node 22+.

## Local setup

1. Create a disposable project/branch at https://console.neon.tech and copy its PostgreSQL connection string.
2. `pnpm install`
3. `cp .env.example .env` and set DATABASE_URL (keep the Neon SSL parameters); set DEMO_SEED=true for this demo only.
4. `pnpm db:push` (inspect the proposed schema changes; use a new database).
5. `pnpm db:seed`
6. `pnpm dev` (http://localhost:4000/api)

For migration-managed environments instead of db:push, use db:generate then db:migrate. Never expose DATABASE_URL to the frontend. Disable DEMO_SEED after initialization.

## Demo credentials

| ID | Login email | Password |
| --- | --- | --- |
| M-1001 | hello@oakandco.example | OakDemo2026! |
| M-1002 | hello@maplestudio.example | MapleDemo2026! |

Login email is intentionally distinct from editable contact email. Seed is non-production only and will not overwrite existing accounts.

## API

Base: `/api`. JSON body, JSON responses. Use `credentials: 'include'` on browser fetch calls. On local development use localhost for both frontend and API, not a mixture of localhost and 127.0.0.1. FRONTEND_ORIGIN must match the frontend origin exactly. Cookies are HTTP-only and SameSite=Lax, Secure in production. Deploy frontend and API on the same site (or behind a same-origin proxy), with HTTPS. Cross-site hosting requires a different cookie/CSRF design.

- POST /auth/login: `{ "email": "hello@oakandco.example", "password": "OakDemo2026!" }`. Sets cookie, returns profile and expiresAt.
- GET /auth/session: validates cookie and returns profile and expiresAt.
- POST /auth/logout: revokes current session and clears cookie.
- GET /merchants/me: current profile.
- PATCH /merchants/me: `{ "businessName": "Oak & Co. Market", "contactEmail": "contact@oakandco.example" }`. Both editable fields are required for the form submission.
- GET /merchants/:id and PATCH /merchants/:id: same contract, but returns 403 if the session belongs to a different merchant. IDs are like M-1001.
- GET /health: process liveness, not database readiness.

Successful responses contain `success: true` and profile `data` where applicable (id, businessName, contactEmail, updatedAt). Errors contain `success: false`, `code`, `message`, and optional field-level `errors` (arrays of strings).

| Screen | API response |
| --- | --- |
| Sign-in required | 401 SIGN_IN_REQUIRED |
| Invalid credentials | 401 INVALID_CREDENTIALS |
| Invalid form | 400 VALIDATION_ERROR |
| Save success | 200 PROFILE_UPDATED |
| Save failed | 500 INTERNAL_ERROR (keep form values; retry) |
| Access denied | 403 ACCESS_DENIED |
| Session expired or revoked | 401 SESSION_EXPIRED (when cookie remains) |
| Signed out | 200 on logout |

## Frontend example

See `scripts/frontend-example.ts` for typed fetch functions. Redirect from protected pages on 401 and display the appropriate sign-in message. If a formerly authenticated frontend receives SIGN_IN_REQUIRED, it can show session-expired recovery as well. Do not clear edit state on a failed save. Cancel is client-side and does not need an endpoint.

## Checks

`pnpm typecheck`, `pnpm build`. With the seeded disposable database and API running, use `pnpm test:smoke`. The smoke test temporarily updates and restores Oak's profile, so never run it against real data. To manually test expiry, set the appropriate session's expires_at to a past date in the disposable database and call GET /auth/session with its cookie.

## Deployment notes

Sessions expire after SESSION_HOURS (8 by default). The DB holds hashes of session tokens rather than raw tokens. Passwords are salted and hashed with scrypt. Login throttling is in-memory (use a shared rate-limit store and correctly configure trusted proxies for multi-instance deployments). Schedule deletion of expired sessions in production, e.g. `DELETE FROM sessions WHERE expires_at < now();`. Demo account creation only; no registration, password reset, MFA, or full production audit trail is included. The user must supply the Neon connection string; this project does not provision a database automatically.
