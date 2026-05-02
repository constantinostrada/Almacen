import { DomainException } from '../exceptions/DomainException';
import { Money } from '../value-objects/Money';
import { ProductId } from '../value-objects/ProductId';
import { StockQuantity } from '../value-objects/StockQuantity';

export interface ProductProps {
  id: ProductId;
  name: string;
  description: string;
  sku: string;
  price: Money;
  stock: StockQuantity;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

/**
 * Entity — Product
 *
 * Represents a storable item in the warehouse (almacén).
 * Enforces all business invariants via its own methods.
 * Identity is determined by `ProductId`, not by reference.
 */
export class Product {
  private readonly _id: ProductId;
  private _name: string;
  private _description: string;
  private _sku: string;
  private _price: Money;
  private _stock: StockQuantity;
  private _createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._sku = props.sku;
    this._price = props.price;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
    this._deletedAt = props.deletedAt;
  }

  // ─── Factory ─────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    name: string;
    description: string;
    sku: string;
    price: Money;
    stock?: StockQuantity;
  }): Product {
    Product.assertValidName(props.name);
    Product.assertValidSku(props.sku);

    const now = new Date();
    return new Product({
      id: props.id,
      name: props.name.trim(),
      description: props.description.trim(),
      sku: props.sku.trim().toUpperCase(),
      price: props.price,
      stock: props.stock ?? StockQuantity.zero(),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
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

  get price(): Money {
    return this._price;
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

  get deletedAt(): Date | null {
    return this._deletedAt;
  }

  get isDeleted(): boolean {
    return this._deletedAt !== null;
  }

  // ─── Business Methods ─────────────────────────────────────────────────────────

  updateDetails(name: string, description: string): void {
    Product.assertValidName(name);
    this._name = name.trim();
    this._description = description.trim();
    this._updatedAt = new Date();
  }

  updatePrice(price: Money): void {
    this._price = price;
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

  /**
   * Marks the product as deleted by recording the current timestamp.
   * The product is NOT removed from the store — it is hidden from queries.
   */
  softDelete(): void {
    this._deletedAt = new Date();
    this._updatedAt = new Date();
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
}
