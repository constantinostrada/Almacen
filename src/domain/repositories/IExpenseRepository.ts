import type { Expense } from '../entities/Expense';
import type { BranchId } from '../value-objects/BranchId';
import type { Money } from '../value-objects/Money';

/**
 * Repository Interface — IExpenseRepository
 *
 * Persistence contract for Expense entities and aggregate queries.
 */
export interface IExpenseRepository {
  /** Persist a new expense. */
  save(expense: Expense): Promise<void>;

  /**
   * Sum the amounts of all expenses for a branch whose paidAt falls in
   * the half-open interval [from, to). Returns Money.create(0, currency)
   * if there are no matches.
   */
  sumByBranchInRange(branchId: BranchId, from: Date, to: Date): Promise<Money>;
}
