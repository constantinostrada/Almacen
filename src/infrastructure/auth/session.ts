/**
 * Infrastructure — Auth / Session
 *
 * Hardcoded single-admin authentication backed by environment variables.
 * Sessions are issued as HS256 JWTs and stored in an httpOnly cookie.
 *
 * All primitives used here (Web Crypto, `TextEncoder`, `atob`/`btoa`) are
 * available in both the Node.js and Edge runtimes, so the same module can be
 * imported from route handlers AND from `middleware.ts`.
 *
 * Env vars (must be set in `.env.local`):
 *   - ADMIN_EMAIL      — the only accepted login identifier
 *   - ADMIN_PASSWORD   — plain-text password (single-admin prototype)
 *   - AUTH_SECRET      — HMAC secret used to sign session JWTs
 *   - AUTH_SESSION_TTL — optional, session lifetime in seconds (default 8h)
 */

export const SESSION_COOKIE_NAME = 'almacen_session';

const DEFAULT_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  /** Subject — the authenticated admin's email */
  sub: string;
  /** Issued-at (seconds since epoch) */
  iat: number;
  /** Expiration (seconds since epoch) */
  exp: number;
}

export interface SessionCookieOptions {
  name: typeof SESSION_COOKIE_NAME;
  value: string;
  httpOnly: true;
  sameSite: 'lax';
  secure: boolean;
  path: '/';
  maxAge: number;
}

// ─── Env helpers ─────────────────────────────────────────────────────────────

function requireEnv(name: 'ADMIN_EMAIL' | 'ADMIN_PASSWORD' | 'AUTH_SECRET'): string {
  const value = process.env[name];
  if (!value || value.length === 0) {
    throw new Error(
      `[auth] Missing required environment variable: ${name}. ` +
        `Copy .env.local.example to .env.local and set it.`,
    );
  }
  return value;
}

function getSessionTtlSeconds(): number {
  const raw = process.env.AUTH_SESSION_TTL;
  if (!raw) return DEFAULT_TTL_SECONDS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : DEFAULT_TTL_SECONDS;
}

// ─── Base64URL helpers (Edge-compatible) ─────────────────────────────────────

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i] as number);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlEncodeString(str: string): string {
  return base64UrlEncode(new TextEncoder().encode(str));
}

function base64UrlDecodeToBytes(input: string): Uint8Array {
  const padded =
    input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlDecodeToString(input: string): string {
  return new TextDecoder().decode(base64UrlDecodeToBytes(input));
}

// ─── HMAC / JWT primitives ───────────────────────────────────────────────────

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signJwt(payload: SessionPayload): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncodeString(JSON.stringify(header));
  const encodedPayload = base64UrlEncodeString(JSON.stringify(payload));
  const data = `${encodedHeader}.${encodedPayload}`;

  const key = await importHmacKey(requireEnv('AUTH_SECRET'));
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const encodedSignature = base64UrlEncode(new Uint8Array(signature));

  return `${data}.${encodedSignature}`;
}

/**
 * Constant-time string comparison to avoid timing attacks on the session
 * signature and on the admin credentials.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

async function verifyJwt(token: string): Promise<SessionPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, encodedSignature] = parts as [string, string, string];

  const key = await importHmacKey(requireEnv('AUTH_SECRET'));
  const expected = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`),
  );
  const expectedSignature = base64UrlEncode(new Uint8Array(expected));

  if (!timingSafeEqual(expectedSignature, encodedSignature)) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(base64UrlDecodeToString(encodedPayload)) as SessionPayload;
  } catch {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp < now) return null;
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) return null;

  return payload;
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Validates raw credentials against the env-configured admin account.
 * Uses constant-time comparison for both fields to avoid timing leaks.
 */
export function verifyAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = requireEnv('ADMIN_EMAIL');
  const expectedPassword = requireEnv('ADMIN_PASSWORD');

  // Normalise email casing before comparison, but keep lengths independent
  // by running both checks regardless of the first result.
  const emailOk = timingSafeEqual(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase());
  const passwordOk = timingSafeEqual(password, expectedPassword);

  return emailOk && passwordOk;
}

/** Create a signed session JWT for the given admin email. */
export async function createSessionToken(email: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const ttl = getSessionTtlSeconds();
  return signJwt({ sub: email, iat: now, exp: now + ttl });
}

/** Verify a session JWT. Returns `null` if invalid, expired or tampered. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  return verifyJwt(token);
}

/**
 * Build the cookie options used when setting the session cookie on a
 * Next.js `NextResponse`. `secure` is enabled in production only so that
 * local HTTP development still works.
 */
export function buildSessionCookie(value: string): SessionCookieOptions {
  return {
    name: SESSION_COOKIE_NAME,
    value,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: getSessionTtlSeconds(),
  };
}

/** Cookie options for clearing the session (used on logout). */
export function buildClearedSessionCookie(): SessionCookieOptions {
  return {
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
