import type { IProductRepository } from '@/domain/repositories/IProductRepository';

import type { ListProductsDto, PaginatedProductsDto } from '../../dtos/ProductDto';
import { ProductMapper } from '../../mappers/ProductMapper';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/**
 * Use Case — ListProducts
 *
 * Returns a paginated list of products, optionally filtered by free-string
 * category. Invalid pagination values are clamped rather than rejected so
 * the use case stays tolerant of rough UI input.
 */
export class ListProducts {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(dto: ListProductsDto = {}): Promise<PaginatedProductsDto> {
    const rawPage = Number.isFinite(dto.page) ? Number(dto.page) : DEFAULT_PAGE;
    const rawPageSize = Number.isFinite(dto.pageSize)
      ? Number(dto.pageSize)
      : DEFAULT_PAGE_SIZE;

    const page = Math.max(1, Math.floor(rawPage));
    const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(rawPageSize)));
    const offset = (page - 1) * pageSize;

    const category =
      typeof dto.category === 'string' && dto.category.trim().length > 0
        ? dto.category.trim()
        : undefined;

    const [products, total] = await Promise.all([
      this.productRepository.findAll({ category, limit: pageSize, offset }),
      this.productRepository.count({ category }),
    ]);

    return {
      items: ProductMapper.toDtoList(products),
      total,
      page,
      pageSize,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    };
  }
}
