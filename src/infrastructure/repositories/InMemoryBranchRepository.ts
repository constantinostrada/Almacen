import { Branch } from '@/domain/entities/Branch';
import type { IBranchRepository } from '@/domain/repositories/IBranchRepository';
import { BranchId } from '@/domain/value-objects/BranchId';

/**
 * Infrastructure — InMemoryBranchRepository
 *
 * Volatile in-memory store for branches. Seeded with the three branches
 * defined in prisma/seed.ts so the dashboard has stable content during
 * local development. Swap to a Prisma-backed repo in `container.ts` without
 * touching application or domain code.
 */
export class InMemoryBranchRepository implements IBranchRepository {
  private readonly store = new Map<string, Branch>();

  constructor(seedBranches: Branch[] = defaultSeed()) {
    for (const b of seedBranches) {
      this.store.set(b.id.value, b);
    }
  }

  async findAllActive(): Promise<Branch[]> {
    return [...this.store.values()]
      .filter((b) => b.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async findById(id: BranchId): Promise<Branch | null> {
    return this.store.get(id.value) ?? null;
  }
}

function defaultSeed(): Branch[] {
  return [
    Branch.create({
      id: BranchId.create('branch-centro'),
      name: 'Sucursal Centro',
      address: 'Av. Principal 123, Centro',
      phone: '+54 11 4000-0001',
    }),
    Branch.create({
      id: BranchId.create('branch-norte'),
      name: 'Sucursal Norte',
      address: 'Av. Libertador 4500, Zona Norte',
      phone: '+54 11 4000-0002',
    }),
    Branch.create({
      id: BranchId.create('branch-sur'),
      name: 'Sucursal Sur',
      address: 'Av. Hipólito Yrigoyen 8200, Zona Sur',
      phone: '+54 11 4000-0003',
    }),
  ];
}
