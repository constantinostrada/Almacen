import { DomainException } from '../exceptions/DomainException';

/** ISO 4217 currency code, e.g. "USD", "EUR", "MXN" */
export type CurrencyCode = string;

/**
 * Value Object — Money
 *
 * Represents a monetary amount with an associated currency.
 * All amounts are stored as integers in the minor unit (cents / centavos).
 * Immutable; arithmetic returns new instances.
 */
export class Money {
  private readonly _amountInCents: number;
  private readonly _currency: CurrencyCode;

  private constructor(amountInCents: number, currency: CurrencyCode) {
    this._amountInCents = amountInCents;
    this._currency = currency;
  }

  static create(amountInCents: number, currency: CurrencyCode): Money {
    if (!Number.isInteger(amountInCents) || amountInCents < 0) {
      throw new DomainException(
        `Invalid monetary amount: ${amountInCents}. Must be a non-negative integer (cents).`,
      );
    }
    const trimmedCurrency = currency.trim().toUpperCase();
    if (trimmedCurrency.length !== 3) {
      throw new DomainException(`Invalid currency code: "${currency}". Must be ISO 4217 (3 chars).`);
    }
    return new Money(amountInCents, trimmedCurrency);
  }

  get amountInCents(): number {
    return this._amountInCents;
  }

  get currency(): CurrencyCode {
    return this._currency;
  }

  /** Decimal representation, e.g. 1099 → 10.99 */
  get amount(): number {
    return this._amountInCents / 100;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this._amountInCents + other._amountInCents, this._currency);
  }

  equals(other: Money): boolean {
    return this._amountInCents === other._amountInCents && this._currency === other._currency;
  }

  private assertSameCurrency(other: Money): void {
    if (this._currency !== other._currency) {
      throw new DomainException(
        `Currency mismatch: cannot operate on "${this._currency}" and "${other._currency}".`,
      );
    }
  }

  toString(): string {
    return `${this.amount.toFixed(2)} ${this._currency}`;
  }
}
