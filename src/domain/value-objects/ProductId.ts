import { DomainException } from '../exceptions/DomainException';

/**
 * Value Object — ProductId
 *
 * Wraps a product's unique identifier as a typed, immutable value.
 * Equality is determined by value, not by reference.
 */
export class ProductId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  /**
   * Creates a ProductId from a raw string, enforcing format rules.
   */
  static create(value: string): ProductId {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new DomainException('ProductId cannot be empty.');
    }
    // UUIDs or non-empty strings are accepted; extend validation as required.
    return new ProductId(trimmed);
  }

  get value(): string {
    return this._value;
  }

  equals(other: ProductId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
