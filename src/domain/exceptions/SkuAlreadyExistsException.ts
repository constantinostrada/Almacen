import { DomainException } from './DomainException';

/**
 * Thrown when attempting to create (or rename) a product with a SKU that is
 * already in use by another product. Enforces the SKU-unique business rule
 * at the application boundary; the persistence layer enforces the same rule
 * via a unique constraint.
 */
export class SkuAlreadyExistsException extends DomainException {
  public readonly sku: string;

  constructor(sku: string) {
    super(`A product with SKU "${sku}" already exists.`);
    this.sku = sku;
  }
}
