import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Helper — parseBody
 *
 * Safely parses the JSON body from a Next.js Request.
 * Returns a typed result object instead of throwing.
 */
export async function parseBody<T>(
  req: NextRequest,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  try {
    const data = (await req.json()) as T;
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: { code: 'BAD_REQUEST', message: 'Invalid JSON body.' } },
        { status: 400 },
      ),
    };
  }
}
