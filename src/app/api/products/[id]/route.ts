/**
 * Route Handler — /api/products/[id]
 *
 * GET    /api/products/:id  → GetProduct
 * PUT    /api/products/:id  → UpdateProduct
 * DELETE /api/products/:id  → DeleteProduct
 */

import type { NextRequest } from 'next/server';

import type { UpdateProductDto } from '@/application/dtos/ProductDto';
import { handleError, noContent, ok } from '@/interfaces/http/helpers/apiResponse';
import { parseBody } from '@/interfaces/http/helpers/parseBody';
import { makeDeleteProduct, makeGetProduct, makeUpdateProduct } from '@/interfaces/http/container';

interface RouteContext {
  params: { id: string };
}

export async function GET(
  _req: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const result = await makeGetProduct().execute({ id: params.id });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const parsed = await parseBody<Omit<UpdateProductDto, 'id'>>(req);
    if (!parsed.ok) return parsed.response;

    const dto: UpdateProductDto = { id: params.id, ...parsed.data };
    const result = await makeUpdateProduct().execute(dto);
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    await makeDeleteProduct().execute({ id: params.id });
    return noContent();
  } catch (error) {
    return handleError(error);
  }
}
