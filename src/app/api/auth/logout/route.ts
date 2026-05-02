/**
 * Route Handler — /api/auth/logout
 *
 * POST /api/auth/logout  → 200 + cleared session cookie
 *
 * Logout is idempotent: it always responds 200 and always clears the
 * session cookie, regardless of whether a session existed.
 */

import { buildClearedSessionCookie } from '@/interfaces/http/auth';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

export function POST(): Response {
  try {
    const response = ok<{ loggedOut: true }>({ loggedOut: true });
    response.cookies.set(buildClearedSessionCookie());
    return response;
  } catch (error) {
    return handleError(error);
  }
}
