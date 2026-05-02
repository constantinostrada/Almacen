import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import { ValidationException } from '@/domain/exceptions/ValidationException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';

import type { ProductDto, UpdateProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

/**
 * Use Case — UpdateProduct
 *
 * Updates the editable details (name, description, category) of an existing
 * product. SKU is intentionally immutable: changing it would break the
 * uniqueness contract used by stock movements to reference the product.
 */
export class UpdateProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: UpdateProductDto): Promise<ProductDto> {
    if (typeof dto.id !== 'string' || dto.id.trim().length === 0) {
      throw new ValidationException('id', 'Product id is required.');
    }
    if (typeof dto.name !== 'string' || dto.name.trim().length === 0) {
      throw new ValidationException('name', 'Name is required.');
    }

    const productId = ProductId.create(dto.id);
    const product = await this.productRepository.findById(productId);

    if (product === null) {
      throw new ProductNotFoundException(dto.id);
    }

    product.updateDetails({
      name: dto.name,
      description: dto.description ?? product.description,
      category: dto.category ?? product.category,
    });
    await this.productRepository.update(product);

    return ProductMapper.toDto(product);
  }
}
