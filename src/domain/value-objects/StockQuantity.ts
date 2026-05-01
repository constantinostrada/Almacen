import { InvalidStockQuantityException } from '../exceptions/InvalidStockQuantityException';

/**
 * Value Object — StockQuantity
 *
 * Represents the number of units of a product in the warehouse.
 * Immutable; all arithmetic returns new instances.
 */
export class StockQuantity {
  private readonly _value: number;

  private constructor(value: number) {
    this._value = value;
  }

  static create(value: number): StockQuantity {
    if (!Number.isInteger(value) || value < 0) {
      throw new InvalidStockQuantityException(value);
    }
    return new StockQuantity(value);
  }

  static zero(): StockQuantity {
    return new StockQuantity(0);
  }

  get value(): number {
    return this._value;
  }

  add(other: StockQuantity): StockQuantity {
    return StockQuantity.create(this._value + other._value);
  }

  subtract(other: StockQuantity): StockQuantity {
    return StockQuantity.create(this._value - other._value);
  }

  isGreaterThan(other: StockQuantity): boolean {
    return this._value > other._value;
  }

  equals(other: StockQuantity): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return String(this._value);
  }
}
