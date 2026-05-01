/**
 * Route Handler — /api/products/[id]/stock
 *
 * PATCH /api/products/:id/stock  → AdjustStock
 *
 * Accepts { quantityDelta: number } in the request body.
 * Positive values add stock; negative values remove stock.
 */

import type { NextRequest } from 'next/server';

import type { AdjustStockDto } from '@/application/dtos/ProductDto';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';
import { parseBody } from '@/interfaces/http/helpers/parseBody';
import { makeAdjustStock } from '@/interfaces/http/container';

interface RouteContext {
  params: { id: string };
}

export async function PATCH(
  req: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const parsed = await parseBody<{ quantityDelta: number }>(req);
    if (!parsed.ok) return parsed.response;

    const dto: AdjustStockDto = {
      productId: params.id,
      quantityDelta: parsed.data.quantityDelta,
    };

    const result = await makeAdjustStock().execute(dto);
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}
