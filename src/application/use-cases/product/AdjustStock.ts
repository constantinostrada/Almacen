import { DomainException } from '@/domain/exceptions/DomainException';
import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';
import { StockQuantity } from '@/domain/value-objects/StockQuantity';

import type { AdjustStockDto, ProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

/**
 * Use Case — AdjustStock
 *
 * Increases or decreases the stock of a product.
 * A positive `quantityDelta` adds stock; a negative delta removes it.
 */
export class AdjustStock {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: AdjustStockDto): Promise<ProductDto> {
    if (dto.quantityDelta === 0) {
      throw new DomainException('quantityDelta must be non-zero.');
    }

    const productId = ProductId.create(dto.productId);
    const product = await this.productRepository.findById(productId);

    if (product === null) {
      throw new ProductNotFoundException(dto.productId);
    }

    const absQuantity = StockQuantity.create(Math.abs(dto.quantityDelta));

    if (dto.quantityDelta > 0) {
      product.addStock(absQuantity);
    } else {
      product.removeStock(absQuantity);
    }

    await this.productRepository.update(product);

    return ProductMapper.toDto(product);
  }
}
