import type { Product } from '../entities/Product';
import type { ProductId } from '../value-objects/ProductId';

/**
 * Repository Interface — IProductRepository
 *
 * Defines the persistence contract for Product entities.
 * This interface lives in the domain layer; implementations live in infrastructure.
 *
 * All methods are asynchronous to support both local (in-memory) and
 * remote (database) implementations transparently.
 */
export interface IProductRepository {
  /** Persist a new product. Throws if a product with the same SKU already exists. */
  save(product: Product): Promise<void>;

  /** Overwrite an existing product's data. */
  update(product: Product): Promise<void>;

  /** Find a product by its unique identifier. Returns null if not found. */
  findById(id: ProductId): Promise<Product | null>;

  /** Find a product by its SKU. Returns null if not found. */
  findBySku(sku: string): Promise<Product | null>;

  /** Return all products, optionally filtered by category. */
  findAll(options?: { categoryId?: string; limit?: number; offset?: number }): Promise<Product[]>;

  /** Count all products (for pagination). */
  count(options?: { categoryId?: string }): Promise<number>;

  /** Permanently remove a product by its identifier. */
  delete(id: ProductId): Promise<void>;
}
