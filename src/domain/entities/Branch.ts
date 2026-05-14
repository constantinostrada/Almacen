import { DomainException } from '../exceptions/DomainException';
import { BranchId } from '../value-objects/BranchId';

export interface BranchProps {
  id: BranchId;
  name: string;
  address: string;
  phone: string | null;
  isActive: boolean;
}

/**
 * Entity — Branch (Sucursal)
 *
 * A physical store/warehouse where products are stocked and expenses are
 * recorded. Identity is established by `BranchId`.
 */
export class Branch {
  private readonly _id: BranchId;
  private readonly _name: string;
  private readonly _address: string;
  private readonly _phone: string | null;
  private readonly _isActive: boolean;

  private constructor(props: BranchProps) {
    this._id = props.id;
    this._name = props.name;
    this._address = props.address;
    this._phone = props.phone;
    this._isActive = props.isActive;
  }

  static create(props: {
    id: BranchId;
    name: string;
    address: string;
    phone?: string | null;
    isActive?: boolean;
  }): Branch {
    Branch.assertValidName(props.name);
    return new Branch({
      id: props.id,
      name: props.name.trim(),
      address: props.address.trim(),
      phone: props.phone?.trim() || null,
      isActive: props.isActive ?? true,
    });
  }

  static reconstitute(props: BranchProps): Branch {
    return new Branch(props);
  }

  get id(): BranchId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get address(): string {
    return this._address;
  }

  get phone(): string | null {
    return this._phone;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  equals(other: Branch): boolean {
    return this._id.equals(other._id);
  }

  private static assertValidName(name: string): void {
    if (!name || name.trim().length < 2) {
      throw new DomainException('Branch name must have at least 2 characters.');
    }
    if (name.trim().length > 120) {
      throw new DomainException('Branch name must not exceed 120 characters.');
    }
  }
}
