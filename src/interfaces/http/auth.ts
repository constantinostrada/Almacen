/**
 * Interfaces Layer — Auth Façade
 *
 * Re-exports the auth primitives from infrastructure so that route handlers,
 * pages and middleware in the interfaces layer don't cross the dependency
 * boundary directly. Contains no logic — only re-exports.
 */

export {
  SESSION_COOKIE_NAME,
  buildClearedSessionCookie,
  buildSessionCookie,
  createSessionToken,
  verifyAdminCredentials,
  verifySessionToken,
} from '@/infrastructure/auth/session';

export type { SessionCookieOptions, SessionPayload } from '@/infrastructure/auth/session';
