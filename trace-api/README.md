# Trace Payment Investigation API

Read-only synthetic payment operations API. Express 5, TypeScript, Neon PostgreSQL, Drizzle ORM and Zod. Node 22+ and pnpm required.

## Setup

```sh
pnpm install
cp .env.example .env
```

Create a project at https://console.neon.tech, open Connect and copy its PostgreSQL connection string into `.env` as DATABASE_URL (keep SSL enabled). Never expose this string in Vite or commit `.env`. Use a dedicated demo database/branch.

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Alternatively, for a disposable development database, use `pnpm db:push` instead of generate + migrate. Do not mix the two workflows on the same database. Seed is an atomic insert-only batch; rerunning it skips existing rows rather than replacing them. The API listens on http://localhost:4000/api. CORS defaults to http://localhost:5173. Run `pnpm build`, `pnpm start`, `pnpm test`, or `pnpm db:studio` as needed.

## API

All successes are `{success:true,data:...}`; errors are `{success:false,code,message}`. Amounts use integer cents (`amountCents`) and a decimal display string (`amount`). Dates are ISO UTC; format in Africa/Johannesburg for SAST, including milliseconds for event rows.

| GET path (prefix /api) | Data |
|---|---|
| /payments | Payment cards |
| /payments/search?reference=PAY-000184 | Payment, sorted events, incidentIds |
| /payments/:reference | Same investigation |
| /payments/:reference/events | Timeline |
| /incidents | Incident list |
| /incidents/:id | Incident plus payment |
| /release-checks | Computed synthetic fixture checks, not CI results |
| /health | DB connectivity (503 on failure) |

Search trims and uppercases the reference. `PAY-999999` returns 404 PAYMENT_NOT_FOUND, malformed input returns 400 INVALID_REFERENCE, unexpected errors return 500 INTERNAL_ERROR. A declined payment is a valid successful investigation (HTTP 200). A GET does not initiate payment or issue receipts.

```sh
curl 'http://localhost:4000/api/payments/search?reference=PAY-000184'
curl 'http://localhost:4000/api/payments/PAY-000185'
curl 'http://localhost:4000/api/incidents/INC-001'
curl 'http://localhost:4000/api/payments/search?reference=PAY-999999'
```

## React integration

```ts
const base = 'http://localhost:4000/api';
export async function searchPayment(reference: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ reference });
  const response = await fetch(`${base}/payments/search?${query}`, { signal });
  const result = await response.json();
  if (response.status === 404 && result.code === 'PAYMENT_NOT_FOUND') return null;
  if (!response.ok) throw new Error(result.message ?? 'Search failed');
  return result.data;
}
```

Use loading while awaiting search, not-found for null, error for a rejected promise, and success for a returned investigation. Abort old requests when replacing a search. Render `scenario` for the banner and demo card badge, `status` for final payment status, `receipt ?? 'Not issued'` for receipt. `new Intl.NumberFormat('en-ZA',{style:'currency',currency:'ZAR'}).format(payment.amountCents / 100)` formats the amount. Use `Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23'})` for event time.

## Scope and security

The supplied UI shows a support investigation flow, not a checkout API. This implementation deliberately exposes no write/charge endpoints and does not simulate an actual payment processor or dropped network response. Release checks are derived from the three fixtures because no release-check page details were supplied. The tests use a fake repository and do not validate Neon connectivity or actual processor idempotency. No card data, passwords or tokens are stored or returned. Helmet, local CORS, request IDs, rate limiting and generic error responses are included. This is a local synthetic demo with no authentication; do not deploy for real payment data without authentication, authorization, audit controls, least-privilege DB credentials, pagination, and real integration/security tests. Server binds to loopback for local use. CORS is not authentication.
