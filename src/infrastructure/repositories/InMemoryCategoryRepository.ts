import type { Category } from '@/domain/entities/Category';
import { DomainException } from '@/domain/exceptions/DomainException';
import type { ICategoryRepository } from '@/domain/repositories/ICategoryRepository';

/**
 * Infrastructure — InMemoryCategoryRepository
 *
 * Volatile, in-memory implementation of ICategoryRepository.
 */
export class InMemoryCategoryRepository implements ICategoryRepository {
  private readonly store = new Map<string, Category>();

  async save(category: Category): Promise<void> {
    this.store.set(category.id, category);
  }

  async findById(id: string): Promise<Category | null> {
    return this.store.get(id) ?? null;
  }

  async findAll(): Promise<Category[]> {
    return [...this.store.values()];
  }

  async delete(id: string): Promise<void> {
    if (!this.store.has(id)) {
      throw new DomainException(`Cannot delete category "${id}": it does not exist.`);
    }
    this.store.delete(id);
  }
}
