/**
 * Validator — createProductSchema
 *
 * Zod schema for the POST /api/products request body.
 * Validates the three required fields exposed by the HTTP interface:
 *   - name:  non-empty string
 *   - sku:   uppercase alphanumeric + hyphens only (e.g. "WIDGET-001")
 *   - price: positive number (represents the price value supplied by the caller)
 *
 * Note: the domain uses `priceAmountInCents` internally; the HTTP layer accepts
 * a plain `price` number and is responsible for forwarding it appropriately to
 * the use-case DTO (CreateProductDto).
 *
 * Lives in the interfaces layer — it knows about HTTP contracts, not business
 * rules.
 */

import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, { message: 'name is required and must not be empty.' }),
  sku: z.string().regex(/^[A-Z0-9-]+$/, {
    message: 'sku must contain only uppercase letters, digits, and hyphens (e.g. WIDGET-001).',
  }),
  price: z.number().positive({ message: 'price must be a positive number.' }),
});

/** Inferred TypeScript type — keeps DTO and schema in sync without duplication. */
export type CreateProductBody = z.infer<typeof createProductSchema>;
