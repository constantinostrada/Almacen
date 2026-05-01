import { DomainException } from './DomainException';

/**
 * Thrown when a stock quantity violates domain rules
 * (e.g. negative value or exceeds warehouse capacity).
 */
export class InvalidStockQuantityException extends DomainException {
  constructor(quantity: number) {
    super(`Stock quantity "${quantity}" is invalid. It must be a non-negative integer.`);
  }
}
