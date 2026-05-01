import type { Product } from '@/domain/entities/Product';

import type { ProductDto } from '../dtos/ProductDto';

/**
 * Mapper — ProductMapper
 *
 * Converts between domain entities and application DTOs.
 * Lives in the application layer because it knows the shape of both.
 */
export class ProductMapper {
  static toDto(product: Product): ProductDto {
    return {
      id: product.id.value,
      name: product.name,
      description: product.description,
      sku: product.sku,
      priceAmountInCents: product.price.amountInCents,
      priceCurrency: product.price.currency,
      stockQuantity: product.stock.value,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }

  static toDtoList(products: Product[]): ProductDto[] {
    return products.map(ProductMapper.toDto);
  }
}
