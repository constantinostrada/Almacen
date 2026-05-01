import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';

import type { ProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

export interface GetProductDto {
  id: string;
}

/**
 * Use Case — GetProduct
 *
 * Retrieves a single product by its identifier and returns a ProductDto.
 * Throws ProductNotFoundException if no product matches.
 */
export class GetProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: GetProductDto): Promise<ProductDto> {
    const productId = ProductId.create(dto.id);
    const product = await this.productRepository.findById(productId);

    if (product === null) {
      throw new ProductNotFoundException(dto.id);
    }

    return ProductMapper.toDto(product);
  }
}
