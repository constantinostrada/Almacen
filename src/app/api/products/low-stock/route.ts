/**
 * Route Handler — /api/products/low-stock
 *
 * GET /api/products/low-stock?threshold=5  → GetLowStockProducts
 */

import type { NextRequest } from 'next/server';

import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';
import { makeGetLowStockProducts } from '@/interfaces/http/container';

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const { searchParams } = req.nextUrl;
    const threshold = searchParams.has('threshold')
      ? Number(searchParams.get('threshold'))
      : undefined;

    const result = await makeGetLowStockProducts().execute({ threshold });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}
