import type { IProductRepository } from '@/domain/repositories/IProductRepository';

import type { ListProductsDto, PaginatedProductsDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;

/**
 * Use Case — ListProducts
 *
 * Returns a paginated list of products, optionally filtered by category.
 */
export class ListProducts {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: ListProductsDto): Promise<PaginatedProductsDto> {
    const page = Math.max(1, dto.page ?? DEFAULT_PAGE);
    const pageSize = Math.min(100, Math.max(1, dto.pageSize ?? DEFAULT_PAGE_SIZE));
    const offset = (page - 1) * pageSize;

    const [products, total] = await Promise.all([
      this.productRepository.findAll({
        categoryId: dto.categoryId,
        limit: pageSize,
        offset,
      }),
      this.productRepository.count({ categoryId: dto.categoryId }),
    ]);

    return {
      items: ProductMapper.toDtoList(products),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
