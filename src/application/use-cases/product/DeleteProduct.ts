import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { ProductId } from '@/domain/value-objects/ProductId';

export interface DeleteProductDto {
  id: string;
}

/**
 * Use Case — DeleteProduct
 *
 * Soft-deletes a product from the warehouse by recording a `deletedAt` timestamp.
 * The product record is retained for audit purposes but hidden from all queries.
 * Throws ProductNotFoundException if the product does not exist (or is already deleted).
 */
export class DeleteProduct {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: DeleteProductDto): Promise<void> {
    const productId = ProductId.create(dto.id);
    const product = await this.productRepository.findById(productId);

    if (product === null) {
      throw new ProductNotFoundException(dto.id);
    }

    await this.productRepository.softDelete(productId);
  }
}
