import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import { StockAlertService } from '@/domain/services/StockAlertService';

import type { ProductDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

export interface GetLowStockProductsDto {
  threshold?: number;
}

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

/**
 * Use Case — GetLowStockProducts
 *
 * Returns all products whose stock level is at or below the threshold.
 * Delegates the "low stock" business rule to the StockAlertService.
 */
export class GetLowStockProducts {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: GetLowStockProductsDto): Promise<ProductDto[]> {
    const threshold = dto.threshold ?? DEFAULT_LOW_STOCK_THRESHOLD;
    const alertService = new StockAlertService(threshold);

    const allProducts = await this.productRepository.findAll();
    const lowStockProducts = alertService.getLowStockProducts(allProducts);

    return ProductMapper.toDtoList(lowStockProducts);
  }
}
