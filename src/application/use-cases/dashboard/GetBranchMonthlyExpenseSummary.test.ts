import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import { Branch } from '../../../domain/entities/Branch';
import { Expense } from '../../../domain/entities/Expense';
import { BranchId } from '../../../domain/value-objects/BranchId';
import { Money } from '../../../domain/value-objects/Money';
import { InMemoryBranchRepository } from '../../../infrastructure/repositories/InMemoryBranchRepository';
import { InMemoryExpenseRepository } from '../../../infrastructure/repositories/InMemoryExpenseRepository';
import type { Clock } from '../../ports/Clock';

import { GetBranchMonthlyExpenseSummary } from './GetBranchMonthlyExpenseSummary';

class FakeClock implements Clock {
  constructor(private fixed: Date) {}
  now(): Date {
    return new Date(this.fixed.getTime());
  }
  set(d: Date): void {
    this.fixed = d;
  }
}

function buildBranches(): Branch[] {
  return [
    Branch.create({
      id: BranchId.create('branch-centro'),
      name: 'Sucursal Centro',
      address: 'Av. Principal 123',
    }),
    Branch.create({
      id: BranchId.create('branch-norte'),
      name: 'Sucursal Norte',
      address: 'Av. Libertador 4500',
    }),
    Branch.create({
      id: BranchId.create('branch-sur'),
      name: 'Sucursal Sur',
      address: 'Av. Hipólito Yrigoyen 8200',
    }),
  ];
}

function makeExpense(branchId: string, cents: number, paidAt: Date, idSuffix: string): Expense {
  return Expense.create({
    id: `exp-${idSuffix}`,
    branchId: BranchId.create(branchId),
    amount: Money.create(cents, 'ARS'),
    description: `Gasto ${idSuffix}`,
    paidAt,
    categoryId: 'cat-1',
  });
}

describe('GetBranchMonthlyExpenseSummary', () => {
  it('AC1 returns one card per active branch with name and total', async () => {
    const branchRepo = new InMemoryBranchRepository(buildBranches());
    const expenseRepo = new InMemoryExpenseRepository();
    const clock = new FakeClock(new Date(2026, 4, 15)); // 2026-05-15
    const useCase = new GetBranchMonthlyExpenseSummary(branchRepo, expenseRepo, clock);

    await expenseRepo.save(makeExpense('branch-centro', 5_00, new Date(2026, 4, 5), 'a'));
    await expenseRepo.save(makeExpense('branch-norte', 12_00, new Date(2026, 4, 10), 'b'));
    // branch-sur has no expenses this month

    const summaries = await useCase.execute();

    assert.equal(summaries.length, 3, 'one card per active branch');
    const byId = new Map(summaries.map((s) => [s.branchId, s]));

    assert.equal(byId.get('branch-centro')?.branchName, 'Sucursal Centro');
    assert.equal(byId.get('branch-centro')?.totalCents, 500);

    assert.equal(byId.get('branch-norte')?.branchName, 'Sucursal Norte');
    assert.equal(byId.get('branch-norte')?.totalCents, 1200);

    assert.equal(byId.get('branch-sur')?.branchName, 'Sucursal Sur');
    assert.equal(byId.get('branch-sur')?.totalCents, 0);

    for (const s of summaries) {
      assert.equal(s.currency, 'ARS');
    }
  });

  it('AC2 total reflects the current month — recomputes when the clock changes', async () => {
    const branchRepo = new InMemoryBranchRepository(buildBranches());
    const expenseRepo = new InMemoryExpenseRepository();
    const clock = new FakeClock(new Date(2026, 1, 15)); // 2026-02-15
    const useCase = new GetBranchMonthlyExpenseSummary(branchRepo, expenseRepo, clock);

    // Expenses spread across Jan / Feb / Mar 2026 for branch-centro
    await expenseRepo.save(makeExpense('branch-centro', 100_00, new Date(2026, 0, 31, 23, 59), 'jan-end'));
    await expenseRepo.save(makeExpense('branch-centro', 200_00, new Date(2026, 1, 1, 0, 0), 'feb-start'));
    await expenseRepo.save(makeExpense('branch-centro', 300_00, new Date(2026, 1, 28, 23, 59), 'feb-end'));
    await expenseRepo.save(makeExpense('branch-centro', 400_00, new Date(2026, 2, 1, 0, 0), 'mar-start'));

    // February → only feb-start (200) + feb-end (300) = 500
    const feb = await useCase.execute();
    assert.equal(feb.find((s) => s.branchId === 'branch-centro')?.totalCents, 500_00);

    // Move the clock to March → only mar-start (400)
    clock.set(new Date(2026, 2, 10));
    const mar = await useCase.execute();
    assert.equal(mar.find((s) => s.branchId === 'branch-centro')?.totalCents, 400_00);

    // Move the clock to January → only jan-end (100)
    clock.set(new Date(2026, 0, 5));
    const jan = await useCase.execute();
    assert.equal(jan.find((s) => s.branchId === 'branch-centro')?.totalCents, 100_00);
  });

  it('AC2 boundary — December → January transition crosses the year correctly', async () => {
    const branchRepo = new InMemoryBranchRepository(buildBranches());
    const expenseRepo = new InMemoryExpenseRepository();
    const clock = new FakeClock(new Date(2025, 11, 20)); // 2025-12-20
    const useCase = new GetBranchMonthlyExpenseSummary(branchRepo, expenseRepo, clock);

    await expenseRepo.save(makeExpense('branch-centro', 50_00, new Date(2025, 11, 1), 'dec-1'));
    await expenseRepo.save(makeExpense('branch-centro', 70_00, new Date(2025, 11, 31, 23, 59), 'dec-end'));
    await expenseRepo.save(makeExpense('branch-centro', 99_00, new Date(2026, 0, 1), 'jan-next-year'));

    const dec = await useCase.execute();
    assert.equal(dec.find((s) => s.branchId === 'branch-centro')?.totalCents, 120_00);

    clock.set(new Date(2026, 0, 5));
    const jan = await useCase.execute();
    assert.equal(jan.find((s) => s.branchId === 'branch-centro')?.totalCents, 99_00);
  });

  it('AC3 data — re-executing the use case re-reads the repository (no internal cache)', async () => {
    const branchRepo = new InMemoryBranchRepository(buildBranches());
    const expenseRepo = new InMemoryExpenseRepository();
    const clock = new FakeClock(new Date(2026, 4, 15));
    const useCase = new GetBranchMonthlyExpenseSummary(branchRepo, expenseRepo, clock);

    const first = await useCase.execute();
    assert.equal(first.find((s) => s.branchId === 'branch-centro')?.totalCents, 0);

    // Mutate the repo between calls — second execution must see the new state.
    await expenseRepo.save(makeExpense('branch-centro', 25_00, new Date(2026, 4, 10), 'fresh'));

    const second = await useCase.execute();
    assert.equal(second.find((s) => s.branchId === 'branch-centro')?.totalCents, 25_00);
  });

  it('AC4 new expense in the current month moves the total upward', async () => {
    const branchRepo = new InMemoryBranchRepository(buildBranches());
    const expenseRepo = new InMemoryExpenseRepository();
    const clock = new FakeClock(new Date(2026, 4, 20));
    const useCase = new GetBranchMonthlyExpenseSummary(branchRepo, expenseRepo, clock);

    await expenseRepo.save(makeExpense('branch-norte', 10_00, new Date(2026, 4, 5), 'baseline'));

    const before = await useCase.execute();
    const beforeNorte = before.find((s) => s.branchId === 'branch-norte');
    assert.equal(beforeNorte?.totalCents, 1000);

    // Register a brand-new expense for the same branch in the same month.
    await expenseRepo.save(makeExpense('branch-norte', 7_00, new Date(2026, 4, 15), 'new'));

    const after = await useCase.execute();
    const afterNorte = after.find((s) => s.branchId === 'branch-norte');
    assert.equal(afterNorte?.totalCents, 1700, 'total must reflect the newly-registered expense');
  });
});
