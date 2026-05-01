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
import { makeCreateProduct, makeListProducts } from '@/interfaces/http/container';
import { created, handleError, ok } from '@/interfaces/http/helpers/apiResponse';
import { validateBody } from '@/interfaces/http/helpers/validateBody';
import { createProductSchema } from '@/interfaces/http/validators/createProductSchema';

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
    // Validate the request body against the Zod schema.
    // Returns 400 with per-field issue details if parsing or validation fails.
    const validated = await validateBody(req, createProductSchema);
    if (!validated.ok) return validated.response;

    const { name, sku, price } = validated.data;

    const dto: CreateProductDto = {
      name,
      sku,
      // The HTTP interface accepts a plain `price`; the domain stores cents.
      // The caller is expected to send the value in the unit the use case accepts.
      priceAmountInCents: price,
      // Remaining fields keep their defaults / are not exposed by this endpoint.
      description: '',
      priceCurrency: 'USD',
    };

    const result = await makeCreateProduct().execute(dto);
    return created(result);
  } catch (error) {
    return handleError(error);
  }
}
