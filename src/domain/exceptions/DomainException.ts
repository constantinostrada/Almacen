/**
 * Base class for all domain-level exceptions.
 *
 * Domain exceptions represent violations of business rules or invariants.
 * They carry no HTTP status codes or infrastructure concerns.
 */
export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    // Restores the prototype chain in transpiled environments (TypeScript → ES5)
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
