/**
 * Helper — validateBody
 *
 * Combines JSON parsing (via parseBody) and Zod schema validation into a single
 * call.  Returns a discriminated union so route handlers can branch on `.ok`
 * without try/catch boilerplate.
 *
 * On validation failure the helper returns a ready-to-send NextResponse with:
 *   - HTTP 400 Bad Request
 *   - { success: false, error: { code: 'VALIDATION_ERROR', message, issues } }
 *
 * Usage:
 *   const validated = await validateBody(req, mySchema);
 *   if (!validated.ok) return validated.response;
 *   // validated.data is fully typed and safe to use
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { ZodTypeAny, z } from 'zod';

import { parseBody } from './parseBody';

type ValidateBodyResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

export async function validateBody<S extends ZodTypeAny>(
  req: NextRequest,
  schema: S,
): Promise<ValidateBodyResult<z.infer<S>>> {
  // 1. Parse raw JSON — returns 400 if the body isn't valid JSON.
  const parsed = await parseBody<unknown>(req);
  if (!parsed.ok) return parsed;

  // 2. Validate the parsed value against the Zod schema.
  const result = schema.safeParse(parsed.data) as
    | { success: true; data: z.infer<S> }
    | { success: false; error: { issues: Array<{ path: (string | number)[]; message: string }> } };

  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));

    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Request body validation failed.',
            issues,
          },
        },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: result.data };
}
