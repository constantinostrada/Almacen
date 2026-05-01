import type { Category } from '../entities/Category';

/**
 * Repository Interface — ICategoryRepository
 *
 * Defines the persistence contract for Category entities.
 */
export interface ICategoryRepository {
  save(category: Category): Promise<void>;
  findById(id: string): Promise<Category | null>;
  findAll(): Promise<Category[]>;
  delete(id: string): Promise<void>;
}
