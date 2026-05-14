import type { Branch } from '../entities/Branch';
import type { BranchId } from '../value-objects/BranchId';

/**
 * Repository Interface — IBranchRepository
 *
 * Persistence contract for Branch entities. Implementations live in
 * infrastructure; the dashboard use case depends only on this abstraction.
 */
export interface IBranchRepository {
  /** All active branches, ordered for stable presentation. */
  findAllActive(): Promise<Branch[]>;

  /** Find a single branch by id. Returns null if not found. */
  findById(id: BranchId): Promise<Branch | null>;
}
