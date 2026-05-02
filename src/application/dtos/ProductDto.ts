/**
 * DTO — ProductDto
 *
 * Outbound shape returned by all product-related use cases.
 * Contains no domain objects — only plain, serialisable values.
 *
 * Note: products have no fixed price — unit cost is recorded per stock
 * movement. `category` is a free-form string chosen by the operator.
 */
export interface ProductDto {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  stockQuantity: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/**
 * DTO — CreateProductDto
 *
 * Input shape for the CreateProduct use case.
 * `sku` and `name` are required; `description` and `category` default to "".
 */
export interface CreateProductDto {
  sku: string;
  name: string;
  description?: string;
  category?: string;
  initialStockQuantity?: number;
}

/**
 * DTO — UpdateProductDto
 *
 * Input shape for the UpdateProduct use case.
 * SKU is intentionally immutable once the product exists.
 */
export interface UpdateProductDto {
  id: string;
  name: string;
  description?: string;
  category?: string;
}

/**
 * DTO — AdjustStockDto
 *
 * Input shape for the AdjustStock use case.
 */
export interface AdjustStockDto {
  productId: string;
  /** Positive number to add stock; negative to remove stock. */
  quantityDelta: number;
}

/**
 * DTO — ListProductsDto
 *
 * Input shape for paginated product listing.
 * `category` filters by free-string category (case-insensitive exact match).
 */
export interface ListProductsDto {
  category?: string;
  page?: number;
  pageSize?: number;
}

/**
 * DTO — PaginatedProductsDto
 *
 * Output shape for paginated product listing.
 */
export interface PaginatedProductsDto {
  items: ProductDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
