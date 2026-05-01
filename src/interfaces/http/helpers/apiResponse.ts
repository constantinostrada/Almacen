import { NextResponse } from 'next/server';

import { DomainException } from '@/domain/exceptions/DomainException';
import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';

/**
 * Helper — apiResponse
 *
 * Standardises the JSON envelope returned by all API routes.
 * Maps domain exceptions to appropriate HTTP status codes.
 * Lives in the interfaces layer — it knows about HTTP, not business rules.
 */

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export function ok<T>(data: T, status = 200): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

export function created<T>(data: T): NextResponse<ApiSuccessResponse<T>> {
  return ok(data, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function handleError(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof ProductNotFoundException) {
    return NextResponse.json(
      { success: false, error: { code: 'NOT_FOUND', message: error.message } },
      { status: 404 },
    );
  }

  if (error instanceof DomainException) {
    return NextResponse.json(
      { success: false, error: { code: 'DOMAIN_ERROR', message: error.message } },
      { status: 422 },
    );
  }

  // Unknown / unexpected errors — do not leak internals
  console.error('[Almacen] Unexpected error:', error);
  return NextResponse.json(
    { success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } },
    { status: 500 },
  );
}
