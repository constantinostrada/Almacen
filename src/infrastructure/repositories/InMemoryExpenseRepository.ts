import type { Expense } from '@/domain/entities/Expense';
import type { IExpenseRepository } from '@/domain/repositories/IExpenseRepository';
import type { BranchId } from '@/domain/value-objects/BranchId';
import { Money } from '@/domain/value-objects/Money';

const DEFAULT_CURRENCY = 'ARS';

/**
 * Infrastructure — InMemoryExpenseRepository
 *
 * Volatile in-memory store for expenses. Aggregation is computed by scanning
 * the store; a Prisma-backed implementation would push the sum to SQL.
 */
export class InMemoryExpenseRepository implements IExpenseRepository {
  private readonly store: Expense[] = [];

  async save(expense: Expense): Promise<void> {
    this.store.push(expense);
  }

  async sumByBranchInRange(branchId: BranchId, from: Date, to: Date): Promise<Money> {
    const matching = this.store.filter(
      (e) => e.branchId.equals(branchId) && e.isPaidWithin(from, to),
    );

    if (matching.length === 0) {
      return Money.create(0, DEFAULT_CURRENCY);
    }

    return matching.reduce(
      (acc, e) => acc.add(e.amount),
      Money.create(0, matching[0]!.amount.currency),
    );
  }
}
