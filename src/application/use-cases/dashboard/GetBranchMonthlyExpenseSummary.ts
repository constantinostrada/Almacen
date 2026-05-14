import type { IBranchRepository } from '@/domain/repositories/IBranchRepository';
import type { IExpenseRepository } from '@/domain/repositories/IExpenseRepository';

import type { BranchMonthlyExpenseSummaryDto } from '../../dtos/BranchExpenseSummaryDto';
import type { Clock } from '../../ports/Clock';

/**
 * Use Case — GetBranchMonthlyExpenseSummary
 *
 * Returns one summary per active branch with the total of all expenses
 * whose `paidAt` falls within the CURRENT calendar month (local time of
 * the injected Clock). The month boundaries are recomputed on every call
 * — there is no internal caching — so consumers see fresh data each time.
 */
export class GetBranchMonthlyExpenseSummary {
  constructor(
    private readonly branchRepository: IBranchRepository,
    private readonly expenseRepository: IExpenseRepository,
    private readonly clock: Clock,
  ) {}

  async execute(): Promise<BranchMonthlyExpenseSummaryDto[]> {
    const now = this.clock.now();
    const from = startOfMonth(now);
    const to = startOfNextMonth(now);

    const branches = await this.branchRepository.findAllActive();

    return Promise.all(
      branches.map(async (branch) => {
        const total = await this.expenseRepository.sumByBranchInRange(branch.id, from, to);
        return {
          branchId: branch.id.value,
          branchName: branch.name,
          totalCents: total.amountInCents,
          currency: total.currency,
        };
      }),
    );
  }
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function startOfNextMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 1, 0, 0, 0, 0);
}
