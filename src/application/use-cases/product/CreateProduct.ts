import { Product } from '@/domain/entities/Product';
import { SkuAlreadyExistsException } from '@/domain/exceptions/SkuAlreadyExistsException';
import { ValidationException } from '@/domain/exceptions/ValidationException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';
import { StockQuantity } from '@/domain/value-objects/StockQuantity';

import type { CreateProductDto, ProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

/**
 * Use Case — CreateProduct
 *
 * Validates input, enforces SKU uniqueness at the application boundary,
 * creates the Product entity, and persists it via the repository interface.
 *
 * The repository enforces SKU uniqueness a second time at the storage layer
 * to protect against race conditions between the `findBySku` check and
 * `save`. Both paths surface the same `SkuAlreadyExistsException`.
 *
 * Returns a ProductDto — never a domain entity.
 */
export class CreateProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: CreateProductDto): Promise<ProductDto> {
    // ─── Structural validation (required fields) ────────────────────────────
    if (typeof dto.sku !== 'string' || dto.sku.trim().length === 0) {
      throw new ValidationException('sku', 'SKU is required.');
    }
    if (typeof dto.name !== 'string' || dto.name.trim().length === 0) {
      throw new ValidationException('name', 'Name is required.');
    }

    // ─── SKU uniqueness (application-level check) ───────────────────────────
    const existing = await this.productRepository.findBySku(dto.sku);
    if (existing !== null) {
      throw new SkuAlreadyExistsException(dto.sku.trim().toUpperCase());
    }

    // ─── Entity creation (domain invariants) ────────────────────────────────
    const id = ProductId.create(crypto.randomUUID());
    const stock =
      dto.initialStockQuantity !== undefined
        ? StockQuantity.create(dto.initialStockQuantity)
        : StockQuantity.zero();

    const product = Product.create({
      id,
      name: dto.name,
      description: dto.description ?? '',
      sku: dto.sku,
      category: dto.category ?? '',
      stock,
    });

    // Persistence — also enforces SKU uniqueness at the storage layer.
    await this.productRepository.save(product);

    return ProductMapper.toDto(product);
  }
}
