import { DomainException } from '../exceptions/DomainException';

export interface CategoryProps {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
}

/**
 * Entity — Category
 *
 * Groups products into logical buckets within the warehouse.
 */
export class Category {
  private readonly _id: string;
  private _name: string;
  private _description: string;
  private readonly _createdAt: Date;

  private constructor(props: CategoryProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._createdAt = props.createdAt;
  }

  static create(props: { id: string; name: string; description?: string }): Category {
    Category.assertValidName(props.name);
    return new Category({
      id: props.id,
      name: props.name.trim(),
      description: props.description?.trim() ?? '',
      createdAt: new Date(),
    });
  }

  static reconstitute(props: CategoryProps): Category {
    return new Category(props);
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  rename(name: string): void {
    Category.assertValidName(name);
    this._name = name.trim();
  }

  equals(other: Category): boolean {
    return this._id === other._id;
  }

  private static assertValidName(name: string): void {
    if (!name || name.trim().length < 2) {
      throw new DomainException('Category name must have at least 2 characters.');
    }
    if (name.trim().length > 100) {
      throw new DomainException('Category name must not exceed 100 characters.');
    }
  }
}
