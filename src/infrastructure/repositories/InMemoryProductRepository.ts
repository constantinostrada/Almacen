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
      (p) => p.sku === product.sku && !p.id.equals(product.id) && !p.isDeleted,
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
    const product = this.store.get(id.value) ?? null;
    // Exclude soft-deleted products
    if (product === null || product.isDeleted) return null;
    return product;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const normalised = sku.trim().toUpperCase();
    return (
      [...this.store.values()].find((p) => p.sku === normalised && !p.isDeleted) ?? null
    );
  }

  async findAll(options?: {
    categoryId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Product[]> {
    // Exclude soft-deleted products
    let products = [...this.store.values()].filter((p) => !p.isDeleted);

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
    // Exclude soft-deleted products
    return [...this.store.values()].filter((p) => !p.isDeleted).length;
  }

  async delete(id: ProductId): Promise<void> {
    if (!this.store.has(id.value)) {
      throw new DomainException(
        `Cannot delete product "${id.value}": it does not exist.`,
      );
    }
    this.store.delete(id.value);
  }

  async softDelete(id: ProductId): Promise<void> {
    const product = this.store.get(id.value);
    if (product === undefined || product.isDeleted) {
      throw new DomainException(
        `Cannot soft-delete product "${id.value}": it does not exist.`,
      );
    }
    product.softDelete();
    // The product reference in the Map is mutated in place; no re-set needed.
  }
}
