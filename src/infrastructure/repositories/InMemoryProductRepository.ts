import type { Product } from '@/domain/entities/Product';
import { DomainException } from '@/domain/exceptions/DomainException';
import type { IProductRepository } from '@/domain/repositories/IProductRepository';
import type { ProductId } from '@/domain/value-objects/ProductId';

/**
 * Infrastructure — InMemoryProductRepository
 *
 * A volatile, in-memory implementation of IProductRepository.
 * Useful for local development, testing, and Next.js API routes
 * before a real database is wired in.
 *
 * Replace this with a real database adapter (e.g. PrismaProductRepository)
 * without changing any application or domain code.
 */
export class InMemoryProductRepository implements IProductRepository {
  private readonly store = new Map<string, Product>();

  async save(product: Product): Promise<void> {
    const skuConflict = [...this.store.values()].find(
      (p) => p.sku === product.sku && !p.id.equals(product.id),
    );
    if (skuConflict !== undefined) {
      throw new DomainException(
        `A product with SKU "${product.sku}" already exists in the repository.`,
      );
    }
    this.store.set(product.id.value, product);
  }

  async update(product: Product): Promise<void> {
    if (!this.store.has(product.id.value)) {
      throw new DomainException(
        `Cannot update product "${product.id.value}": it does not exist.`,
      );
    }
    this.store.set(product.id.value, product);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.store.get(id.value) ?? null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const normalised = sku.trim().toUpperCase();
    return (
      [...this.store.values()].find((p) => p.sku === normalised) ?? null
    );
  }

  async findAll(options?: {
    categoryId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Product[]> {
    let products = [...this.store.values()];

    // Note: InMemory implementation ignores categoryId — a real DB repo would
    // join on a product–category relationship table.
    if (options?.categoryId) {
      // Placeholder: in a real implementation, filter by category association.
      // For now, return all products.
    }

    const offset = options?.offset ?? 0;
    const limit = options?.limit ?? products.length;

    products = products.slice(offset, offset + limit);

    return products;
  }

  async count(_options?: { categoryId?: string }): Promise<number> {
    return this.store.size;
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
