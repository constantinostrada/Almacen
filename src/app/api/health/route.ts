/**
 * Route Handler — /api/health
 *
 * GET /api/health → Returns service liveness status.
 *
 * Intentionally kept outside the standard ApiSuccessResponse envelope because
 * health checks are consumed by infrastructure tooling (load balancers, uptime
 * monitors) that expect a flat, well-known shape rather than the application's
 * generic { success, data } wrapper.
 */

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export interface HealthResponse {
  status: 'ok';
  timestamp: string; // ISO-8601
  uptime_seconds: number;
}

export function GET(_req: NextRequest): Response {
  const body: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.floor(process.uptime()),
  };

  return NextResponse.json(body, { status: 200 });
}
