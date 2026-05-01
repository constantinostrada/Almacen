/**
 * Route Handler — /api/products
 *
 * GET  /api/products        → ListProducts
 * POST /api/products        → CreateProduct
 *
 * This file belongs to the interfaces layer (Next.js App Router convention
 * forces it into src/app/, but its role is purely that of an HTTP controller).
 * All business logic is delegated to use cases via the interfaces container.
 */

import type { NextRequest } from 'next/server';

import type { CreateProductDto, ListProductsDto } from '@/application/dtos/ProductDto';
import { created, handleError, ok } from '@/interfaces/http/helpers/apiResponse';
import { parseBody } from '@/interfaces/http/helpers/parseBody';
import { makeCreateProduct, makeListProducts } from '@/interfaces/http/container';

export async function GET(req: NextRequest): Promise<Response> {
  try {
    const { searchParams } = req.nextUrl;

    const dto: ListProductsDto = {
      categoryId: searchParams.get('categoryId') ?? undefined,
      page: searchParams.has('page') ? Number(searchParams.get('page')) : undefined,
      pageSize: searchParams.has('pageSize') ? Number(searchParams.get('pageSize')) : undefined,
    };

    const result = await makeListProducts().execute(dto);
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const parsed = await parseBody<CreateProductDto>(req);
    if (!parsed.ok) return parsed.response;

    const result = await makeCreateProduct().execute(parsed.data);
    return created(result);
  } catch (error) {
    return handleError(error);
  }
}
