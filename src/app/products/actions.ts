'use server';

/**
 * Server Actions — Product Catalog
 *
 * Thin interface-layer adapters that expose the product use cases to
 * React Server Components, Client Components, and `<form action={…}>`
 * submissions. Each action:
 *
 *   1. Normalises the incoming payload (FormData or plain object)
 *   2. Invokes the corresponding application use case
 *   3. Returns a tagged result — never throws across the network boundary
 *
 * Business logic lives in the application/domain layers; this file only
 * translates transports and serialises errors.
 */

import { DomainException } from '@/domain/exceptions/DomainException';
import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import { SkuAlreadyExistsException } from '@/domain/exceptions/SkuAlreadyExistsException';
import { ValidationException } from '@/domain/exceptions/ValidationException';
import type {
  CreateProductDto,
  ListProductsDto,
  PaginatedProductsDto,
  ProductDto,
  UpdateProductDto,
} from '@/application/dtos/ProductDto';
import {
  makeCreateProduct,
  makeListProducts,
  makeUpdateProduct,
} from '@/interfaces/http/container';

// ─── Action result envelope ──────────────────────────────────────────────────

export type ActionErrorCode =
  | 'VALIDATION_ERROR'
  | 'SKU_ALREADY_EXISTS'
  | 'NOT_FOUND'
  | 'DOMAIN_ERROR'
  | 'INTERNAL_ERROR';

export interface ActionError {
  code: ActionErrorCode;
  message: string;
  /** Name of the offending input field, when the error is field-scoped. */
  field?: string;
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ActionError };

// ─── Input normalisation helpers ─────────────────────────────────────────────

type CreateProductInput = CreateProductDto | FormData;
type UpdateProductInput = UpdateProductDto | FormData;

function readString(source: FormData, key: string): string | undefined {
  const value = source.get(key);
  return typeof value === 'string' ? value : undefined;
}

function readNumber(source: FormData, key: string): number | undefined {
  const raw = readString(source, key);
  if (raw === undefined || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toCreateDto(input: CreateProductInput): CreateProductDto {
  if (input instanceof FormData) {
    return {
      sku: readString(input, 'sku') ?? '',
      name: readString(input, 'name') ?? '',
      description: readString(input, 'description'),
      category: readString(input, 'category'),
      initialStockQuantity: readNumber(input, 'initialStockQuantity'),
    };
  }
  return input;
}

function toUpdateDto(input: UpdateProductInput): UpdateProductDto {
  if (input instanceof FormData) {
    return {
      id: readString(input, 'id') ?? '',
      name: readString(input, 'name') ?? '',
      description: readString(input, 'description'),
      category: readString(input, 'category'),
    };
  }
  return input;
}

// ─── Error translation ───────────────────────────────────────────────────────

function toActionError(error: unknown): ActionError {
  if (error instanceof ValidationException) {
    return { code: 'VALIDATION_ERROR', message: error.message, field: error.field };
  }
  if (error instanceof SkuAlreadyExistsException) {
    return { code: 'SKU_ALREADY_EXISTS', message: error.message, field: 'sku' };
  }
  if (error instanceof ProductNotFoundException) {
    return { code: 'NOT_FOUND', message: error.message };
  }
  if (error instanceof DomainException) {
    return { code: 'DOMAIN_ERROR', message: error.message };
  }
  console.error('[Almacen] Unexpected server action error:', error);
  return { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' };
}

// ─── Server Actions ──────────────────────────────────────────────────────────

/**
 * Creates a new product in the catalog.
 * Validates required fields (sku, name) and enforces SKU uniqueness.
 */
export async function createProduct(
  input: CreateProductInput,
): Promise<ActionResult<ProductDto>> {
  try {
    const dto = toCreateDto(input);
    const data = await makeCreateProduct().execute(dto);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

/**
 * Updates the editable fields (name, description, category) of an existing
 * product. SKU is immutable.
 */
export async function updateProduct(
  input: UpdateProductInput,
): Promise<ActionResult<ProductDto>> {
  try {
    const dto = toUpdateDto(input);
    const data = await makeUpdateProduct().execute(dto);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}

/**
 * Returns a paginated list of products, optionally filtered by category.
 */
export async function listProducts(
  input: ListProductsDto = {},
): Promise<ActionResult<PaginatedProductsDto>> {
  try {
    const data = await makeListProducts().execute(input);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toActionError(error) };
  }
}
