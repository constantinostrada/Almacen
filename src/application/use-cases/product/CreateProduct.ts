import { Product } from '@/domain/entities/Product';
import { DomainException } from '@/domain/exceptions/DomainException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { Money } from '@/domain/value-objects/Money';
import { ProductId } from '@/domain/value-objects/ProductId';
import { StockQuantity } from '@/domain/value-objects/StockQuantity';

import type { CreateProductDto, ProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

/**
 * Use Case — CreateProduct
 *
 * Validates input, enforces uniqueness, creates the Product entity, and
 * persists it via the repository interface.
 *
 * Returns a ProductDto — never a domain entity.
 */
export class CreateProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: CreateProductDto): Promise<ProductDto> {
    // Check SKU uniqueness (business rule enforced at the application boundary)
    const existing = await this.productRepository.findBySku(dto.sku);
    if (existing !== null) {
      throw new DomainException(`A product with SKU "${dto.sku}" already exists.`);
    }

    const id = ProductId.create(crypto.randomUUID());
    const price = Money.create(dto.priceAmountInCents, dto.priceCurrency);
    const stock =
      dto.initialStockQuantity !== undefined
        ? StockQuantity.create(dto.initialStockQuantity)
        : StockQuantity.zero();

    const product = Product.create({
      id,
      name: dto.name,
      description: dto.description,
      sku: dto.sku,
      price,
      stock,
    });

    await this.productRepository.save(product);

    return ProductMapper.toDto(product);
  }
}
