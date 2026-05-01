# Contract: `GET /api/health`

> **Purpose:** Documents the stable interface that infra tooling (load balancers, uptime monitors, CI smoke tests) can rely on. This is the single source of truth for the shape the handler **must** return — any change here is a breaking change.

---

## 1. Request

| Property | Value |
|---|---|
| Method | `GET` |
| Path | `/api/health` |
| Auth required | No |
| Request body | None |
| Query parameters | None |

### Minimal curl

```bash
curl -i http://localhost:3000/api/health
```

---

## 2. Response — Success

### 2.1 Status Code

```
200 OK
```

### 2.2 Headers

| Header | Expected value | Notes |
|---|---|---|
| `Content-Type` | `application/json` | Set automatically by `NextResponse.json()` |
| `Cache-Control` | *(not set / runtime default)* | Callers MUST NOT cache this response; it is time-sensitive by design |

### 2.3 Body — JSON shape

```jsonc
{
  "status": "ok",          // string literal — always exactly "ok"
  "timestamp": "<ISO-8601>", // e.g. "2024-07-24T15:30:00.000Z"
  "uptime_seconds": 42     // non-negative integer (whole seconds)
}
```

### 2.4 Field-by-field contract

| Field | JSON type | TypeScript type | Constraints | Example |
|---|---|---|---|---|
| `status` | `string` | `"ok"` (string literal) | Always the exact string `"ok"`. No other value is valid. | `"ok"` |
| `timestamp` | `string` | `string` | ISO-8601 UTC datetime produced by `new Date().toISOString()`. Format: `YYYY-MM-DDTHH:mm:ss.sssZ`. | `"2024-07-24T15:30:00.000Z"` |
| `uptime_seconds` | `number` | `number` | Non-negative integer. Produced by `Math.floor(process.uptime())`. Always `>= 0`. | `42` |

### 2.5 TypeScript interface (as implemented)

```typescript
export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  uptime_seconds: number;
}
```

Source: `src/app/api/health/route.ts`

---

## 3. Why this shape (design decisions)

### 3.1 Flat object — NOT wrapped in `ApiSuccessResponse`

All other API routes in this project return:

```jsonc
{ "success": true, "data": { /* ... */ } }
```

The `/api/health` endpoint intentionally deviates from that envelope. Reasons:

- **Infra tooling compatibility:** Load balancers, uptime monitors (e.g. Uptime Robot, Pingdom, AWS Target Group health checks, Kubernetes liveness probes) typically check for a specific flat field (`"status": "ok"`) — they are not aware of the `{ success, data }` wrapper.
- **Standards alignment:** The flat `{ status, timestamp }` pattern matches the de-facto health check convention used by most REST services.
- **No use-case layer needed:** Health data (process uptime, server time) comes directly from Node.js runtime globals, not from any domain entity or repository. Routing through a use case would add indirection with zero benefit.

### 3.2 `status: 'ok'` literal type

Using a TypeScript string literal (`'ok'`) rather than `string` gives compile-time guarantees that the value is never accidentally changed to an arbitrary string.

### 3.3 Synchronous handler

The handler uses `export function GET(...)` (not `async`) because neither `await` nor any Promise is needed. This satisfies the `@typescript-eslint/require-await` rule which forbids `async` functions that never await.

### 3.4 Route Handler placement

File lives in `src/app/api/health/route.ts` following Next.js 14 App Router conventions:

- Named exports per HTTP method (`GET`, `POST`, …)
- `NextRequest` / `NextResponse` from `next/server`
- No `pages/api/` equivalent needed

---

## 4. Integration testing strategy (no running server required)

Because the handler is a **pure function** (given a `NextRequest`, it deterministically returns a `Response`), it can be tested in isolation without spinning up a real HTTP server.

### 4.1 Recommended test pattern (Vitest / Jest)

```typescript
// src/app/api/health/__tests__/health.test.ts
import { NextRequest } from 'next/server';
import { GET } from '../route';

describe('GET /api/health', () => {
  it('returns 200 with the correct shape', async () => {
    const req = new NextRequest('http://localhost/api/health');
    const res = await GET(req);

    // Status
    expect(res.status).toBe(200);

    // Content-Type
    expect(res.headers.get('content-type')).toMatch(/application\/json/);

    // Body shape
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(typeof body.timestamp).toBe('string');
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp); // valid ISO-8601
    expect(typeof body.uptime_seconds).toBe('number');
    expect(body.uptime_seconds).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(body.uptime_seconds)).toBe(true);

    // Envelope guard — must NOT be wrapped
    expect(body.success).toBeUndefined();
    expect(body.data).toBeUndefined();
  });
});
```

### 4.2 Key assertions explained

| Assertion | Rationale |
|---|---|
| `res.status === 200` | Any non-200 breaks load-balancer health checks |
| `body.status === 'ok'` | Most monitors match against this exact string |
| `new Date(body.timestamp).toISOString() === body.timestamp` | Round-tripping through `Date` validates ISO-8601 UTC format |
| `Number.isInteger(body.uptime_seconds)` | `Math.floor()` guarantees this; a float would indicate regression |
| `body.uptime_seconds >= 0` | `process.uptime()` is always non-negative |
| `body.success === undefined` | Ensures no accidental wrapping in `ApiSuccessResponse` envelope |

### 4.3 No error paths

The `/api/health` handler has no expected failure mode: it reads only from Node.js runtime globals (`Date`, `process.uptime()`). A `500` response from this endpoint would indicate a catastrophic Node runtime problem, not a handler bug.

---

## 5. Related files

| File | Role |
|---|---|
| `src/app/api/health/route.ts` | The Route Handler being documented |
| `src/interfaces/http/helpers/apiResponse.ts` | `ApiSuccessResponse` — deliberately NOT used here |
| `src/app/api/products/route.ts` | Example of a route that DOES use the `{ success, data }` envelope |
