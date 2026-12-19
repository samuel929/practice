# Ledger API

Local read-only transaction history demo: Express 5, TypeScript, Drizzle and Neon PostgreSQL. Node 20+ (22 recommended).

## Start

1. Create a fresh Neon project or development branch and copy its PostgreSQL connection string.
2. `pnpm install`
3. `cp .env.example .env` and set DATABASE_URL. Keep it server-side.
4. `pnpm db:push` (development database only; review schema changes).
5. `pnpm db:seed` (24 fictional rows; first six match the screenshot).
6. `pnpm dev`

API listens on http://localhost:4000. Use `pnpm typecheck` or `pnpm build` to verify locally. For controlled schema changes, use `pnpm db:generate` and `pnpm db:migrate` instead of push on a fresh database or a correctly baselined database.

## Endpoints

- GET /health (process liveness only)
- GET /transactions?merchant=Checkers&from=2026-11-01&to=2026-12-15&status=completed&page=1&limit=6
- GET /transactions/:id (positive integer)

Filters are optional. Dates are inclusive ISO calendar dates, merchant is case-insensitive substring search, status is all/completed/pending/failed. Defaults: page=1, limit=6. Max limit=100. Empty results return HTTP 200 with data=[]; invalid query returns 400. Out-of-range pages return empty data; reset page to 1 when filters change.

Amounts are signed decimal strings in ZAR, preserving precision. Use Number(amount) for display only; use exact decimal arithmetic for money calculations. Negative values are debits and positive values are credits. Failed and pending transactions are history records, not posted balance entries.

The API returns { success, data, pagination: { page, limit, total, totalPages, hasNextPage, hasPreviousPage, showingFrom, showingTo } }. Pagination is newest first with id as a tie-breaker. Count and rows are separate reads and may diverge briefly under concurrent writes.

Copy link is a frontend feature: encode filters into the dashboard URL and restore them on load. Do not put credentials in the URL.

## Security

This is a local single-account demo, not a production banking service. No authentication or per-account authorization is implemented. Before deployment add authenticated identity, account ownership checks to every query (including count and lookup), safe logs, rate limiting, TLS and operational controls. CORS is not authentication. Use a separate development database; never seed real banking data.

Live Neon credentials were not available when generating this project. Install dependencies and run typecheck/build and endpoint tests locally before using it.
