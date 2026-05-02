import type { Product } from '@/domain/entities/Product';
import { DomainException } from '@/domain/exceptions/DomainException';
import { SkuAlreadyExistsException } from '@/domain/exceptions/SkuAlreadyExistsException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import type { ProductId } from '@/domain/value-objects/ProductId';

/**
 * Infrastructure — InMemoryProductRepository
 *
 * A volatile, in-memory implementation of IProductRepository.
 * Useful for local development, testing, and Next.js API routes
 * before a real database is wired in.
 *
 * Enforces SKU uniqueness at the storage boundary — the analogue of a
 * `UNIQUE (sku)` constraint in a relational DB. Replace this with a real
 * database adapter (e.g. PrismaProductRepository) without changing any
 * application or domain code.
 */
export class InMemoryProductRepository implements IProductRepository {
  private readonly store = new Map<string, Product>();

  async save(product: Product): Promise<void> {
    const skuConflict = [...this.store.values()].find(
      (p) => p.sku === product.sku && !p.id.equals(product.id),
    );
    if (skuConflict !== undefined) {
      throw new SkuAlreadyExistsException(product.sku);
    }
    this.store.set(product.id.value, product);
  }

  async update(product: Product): Promise<void> {
    if (!this.store.has(product.id.value)) {
      throw new DomainException(
        `Cannot update product "${product.id.value}": it does not exist.`,
      );
    }
    // Defensive: preserve SKU uniqueness on update too, even though the
    // current application layer does not permit SKU changes.
    const skuConflict = [...this.store.values()].find(
      (p) => p.sku === product.sku && !p.id.equals(product.id),
    );
    if (skuConflict !== undefined) {
      throw new SkuAlreadyExistsException(product.sku);
    }
    this.store.set(product.id.value, product);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.store.get(id.value) ?? null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const normalised = sku.trim().toUpperCase();
    return [...this.store.values()].find((p) => p.sku === normalised) ?? null;
  }

  async findAll(options?: {
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<Product[]> {
    let products = [...this.store.values()];

    if (options?.category !== undefined && options.category.trim().length > 0) {
      const needle = options.category.trim().toLowerCase();
      products = products.filter((p) => p.category.toLowerCase() === needle);
    }

    // Stable ordering: newest first, then SKU for determinism.
    products.sort((a, b) => {
      const byDate = b.createdAt.getTime() - a.createdAt.getTime();
      return byDate !== 0 ? byDate : a.sku.localeCompare(b.sku);
    });

    const offset = options?.offset ?? 0;
    const limit = options?.limit ?? products.length;

    return products.slice(offset, offset + limit);
  }

  async count(options?: { category?: string }): Promise<number> {
    if (options?.category === undefined || options.category.trim().length === 0) {
      return this.store.size;
    }
    const needle = options.category.trim().toLowerCase();
    return [...this.store.values()].filter((p) => p.category.toLowerCase() === needle).length;
  }

  async delete(id: ProductId): Promise<void> {
    if (!this.store.has(id.value)) {
      throw new DomainException(
        `Cannot delete product "${id.value}": it does not exist.`,
      );
    }
    this.store.delete(id.value);
  }
}
