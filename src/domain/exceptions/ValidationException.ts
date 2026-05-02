import { DomainException } from './DomainException';

/**
 * Thrown when inbound data fails structural or field-level validation.
 *
 * `field` points to the invalid DTO field so that UI layers can surface
 * the error next to the relevant input. Use this for required-field and
 * shape violations — business-rule violations should still raise the
 * more specific DomainException subclasses.
 */
export class ValidationException extends DomainException {
  public readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.field = field;
  }
}
