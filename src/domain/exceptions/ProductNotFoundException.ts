import { DomainException } from './DomainException';

/**
 * Thrown when a product cannot be found by the given identifier.
 */
export class ProductNotFoundException extends DomainException {
  constructor(productId: string) {
    super(`Product with id "${productId}" was not found.`);
  }
}
