import { DomainException } from '../exceptions/DomainException';
import { BranchId } from '../value-objects/BranchId';
import { Money } from '../value-objects/Money';

export interface ExpenseProps {
  id: string;
  branchId: BranchId;
  amount: Money;
  description: string;
  paidAt: Date;
  categoryId: string;
}

/**
 * Entity — Expense (Gasto)
 *
 * A monetary outflow recorded against a branch and classified by category.
 * `paidAt` is the canonical date used for monthly aggregation.
 */
export class Expense {
  private readonly _id: string;
  private readonly _branchId: BranchId;
  private readonly _amount: Money;
  private readonly _description: string;
  private readonly _paidAt: Date;
  private readonly _categoryId: string;

  private constructor(props: ExpenseProps) {
    this._id = props.id;
    this._branchId = props.branchId;
    this._amount = props.amount;
    this._description = props.description;
    this._paidAt = props.paidAt;
    this._categoryId = props.categoryId;
  }

  static create(props: ExpenseProps): Expense {
    if (!props.id || props.id.trim().length === 0) {
      throw new DomainException('Expense id cannot be empty.');
    }
    if (!props.description || props.description.trim().length === 0) {
      throw new DomainException('Expense description cannot be empty.');
    }
    if (Number.isNaN(props.paidAt.getTime())) {
      throw new DomainException('Expense paidAt must be a valid date.');
    }
    return new Expense({ ...props, description: props.description.trim() });
  }

  static reconstitute(props: ExpenseProps): Expense {
    return new Expense(props);
  }

  get id(): string {
    return this._id;
  }

  get branchId(): BranchId {
    return this._branchId;
  }

  get amount(): Money {
    return this._amount;
  }

  get description(): string {
    return this._description;
  }

  get paidAt(): Date {
    return this._paidAt;
  }

  get categoryId(): string {
    return this._categoryId;
  }

  /** Was this expense paid within the half-open interval [from, to)? */
  isPaidWithin(from: Date, to: Date): boolean {
    const t = this._paidAt.getTime();
    return t >= from.getTime() && t < to.getTime();
  }
}
