import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';

import type { ProductDto, UpdateProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

/**
 * Use Case — UpdateProduct
 *
 * Updates the editable details (name, description) of an existing product.
 */
export class UpdateProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: UpdateProductDto): Promise<ProductDto> {
    const productId = ProductId.create(dto.id);
    const product = await this.productRepository.findById(productId);

    if (product === null) {
      throw new ProductNotFoundException(dto.id);
    }

    product.updateDetails(dto.name, dto.description);
    await this.productRepository.update(product);

    return ProductMapper.toDto(product);
  }
}
