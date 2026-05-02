/**
 * Route Handler — /api/auth/login
 *
 * POST /api/auth/login  { email, password }  → 200 + session cookie
 *
 * Validates the supplied credentials against the env-configured admin
 * account (see `.env.local.example`). On success, issues a signed JWT
 * and stores it in an httpOnly cookie.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import {
  buildSessionCookie,
  createSessionToken,
  verifyAdminCredentials,
} from '@/interfaces/http/auth';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';
import { parseBody } from '@/interfaces/http/helpers/parseBody';

interface LoginRequestBody {
  email?: unknown;
  password?: unknown;
}

interface LoginResponseBody {
  email: string;
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const parsed = await parseBody<LoginRequestBody>(req);
    if (!parsed.ok) return parsed.response;

    const { email, password } = parsed.data;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'BAD_REQUEST', message: 'Email and password are required.' },
        },
        { status: 400 },
      );
    }

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
        },
        { status: 401 },
      );
    }

    const normalisedEmail = email.trim().toLowerCase();
    const token = await createSessionToken(normalisedEmail);

    const response = ok<LoginResponseBody>({ email: normalisedEmail });
    response.cookies.set(buildSessionCookie(token));
    return response;
  } catch (error) {
    return handleError(error);
  }
}
