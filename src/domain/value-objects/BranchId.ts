import { DomainException } from '../exceptions/DomainException';

/**
 * Value Object — BranchId
 *
 * Typed wrapper around a branch (sucursal) identifier.
 * Equality is by value, never by reference.
 */
export class BranchId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): BranchId {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new DomainException('BranchId cannot be empty.');
    }
    return new BranchId(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: BranchId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
