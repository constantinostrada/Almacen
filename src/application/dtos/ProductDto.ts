/**
 * DTO — ProductDto
 *
 * Outbound shape returned by all product-related use cases.
 * Contains no domain objects — only plain, serialisable values.
 */
export interface ProductDto {
  id: string;
  name: string;
  description: string;
  sku: string;
  priceAmountInCents: number;
  priceCurrency: string;
  stockQuantity: number;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

/**
 * DTO — CreateProductDto
 *
 * Input shape for the CreateProduct use case.
 */
export interface CreateProductDto {
  name: string;
  description: string;
  sku: string;
  priceAmountInCents: number;
  priceCurrency: string;
  initialStockQuantity?: number;
}

/**
 * DTO — UpdateProductDto
 *
 * Input shape for the UpdateProduct use case.
 */
export interface UpdateProductDto {
  id: string;
  name: string;
  description: string;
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
 */
export interface ListProductsDto {
  categoryId?: string;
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
