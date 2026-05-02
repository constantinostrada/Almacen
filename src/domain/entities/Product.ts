import { DomainException } from '../exceptions/DomainException';
import { ProductId } from '../value-objects/ProductId';
import { StockQuantity } from '../value-objects/StockQuantity';

export interface ProductProps {
  id: ProductId;
  name: string;
  description: string;
  sku: string;
  category: string;
  stock: StockQuantity;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Entity — Product
 *
 * Represents a storable item in the warehouse (almacén).
 * Enforces all business invariants via its own methods.
 * Identity is determined by `ProductId`, not by reference.
 *
 * Note: products do not carry a fixed price — unit cost is recorded per
 * stock movement (entrada / salida). Keeping price out of the entity avoids
 * the "which price?" ambiguity when costs fluctuate over time.
 */
export class Product {
  private readonly _id: ProductId;
  private _name: string;
  private _description: string;
  private _sku: string;
  private _category: string;
  private _stock: StockQuantity;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._sku = props.sku;
    this._category = props.category;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ─────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    name: string;
    description: string;
    sku: string;
    category: string;
    stock?: StockQuantity;
  }): Product {
    Product.assertValidName(props.name);
    Product.assertValidSku(props.sku);
    Product.assertValidCategory(props.category);

    const now = new Date();
    return new Product({
      id: props.id,
      name: props.name.trim(),
      description: props.description.trim(),
      sku: props.sku.trim().toUpperCase(),
      category: props.category.trim(),
      stock: props.stock ?? StockQuantity.zero(),
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitutes a Product from persistence — no domain events fired. */
  static reconstitute(props: ProductProps): Product {
    return new Product(props);
  }

  // ─── Getters ─────────────────────────────────────────────────────────────────

  get id(): ProductId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get sku(): string {
    return this._sku;
  }

  get category(): string {
    return this._category;
  }

  get stock(): StockQuantity {
    return this._stock;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ─── Business Methods ─────────────────────────────────────────────────────────

  updateDetails(params: { name: string; description: string; category: string }): void {
    Product.assertValidName(params.name);
    Product.assertValidCategory(params.category);
    this._name = params.name.trim();
    this._description = params.description.trim();
    this._category = params.category.trim();
    this._updatedAt = new Date();
  }

  addStock(quantity: StockQuantity): void {
    this._stock = this._stock.add(quantity);
    this._updatedAt = new Date();
  }

  removeStock(quantity: StockQuantity): void {
    if (quantity.isGreaterThan(this._stock)) {
      throw new DomainException(
        `Cannot remove ${quantity.value} units from product "${this._name}": only ${this._stock.value} in stock.`,
      );
    }
    this._stock = this._stock.subtract(quantity);
    this._updatedAt = new Date();
  }

  isLowStock(threshold: StockQuantity): boolean {
    return !this._stock.isGreaterThan(threshold);
  }

  equals(other: Product): boolean {
    return this._id.equals(other._id);
  }

  // ─── Private Guards ───────────────────────────────────────────────────────────

  private static assertValidName(name: string): void {
    if (!name || name.trim().length < 2) {
      throw new DomainException('Product name must have at least 2 characters.');
    }
    if (name.trim().length > 200) {
      throw new DomainException('Product name must not exceed 200 characters.');
    }
  }

  private static assertValidSku(sku: string): void {
    if (!sku || sku.trim().length === 0) {
      throw new DomainException('Product SKU cannot be empty.');
    }
    if (!/^[A-Za-z0-9_-]+$/.test(sku.trim())) {
      throw new DomainException(
        `Product SKU "${sku}" is invalid. Only alphanumeric characters, hyphens, and underscores are allowed.`,
      );
    }
  }

  private static assertValidCategory(category: string): void {
    // Free-form string. Only guard against empty and absurdly long values.
    if (category === undefined || category === null) {
      throw new DomainException('Product category is required.');
    }
    if (category.trim().length > 100) {
      throw new DomainException('Product category must not exceed 100 characters.');
    }
  }
}
