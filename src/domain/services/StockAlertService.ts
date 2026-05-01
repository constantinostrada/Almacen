import type { Product } from '../entities/Product';
import { StockQuantity } from '../value-objects/StockQuantity';

/**
 * Domain Service — StockAlertService
 *
 * Contains business logic that spans multiple entities or does not
 * naturally belong to a single entity.
 *
 * This service identifies products whose stock level falls at or below
 * a configurable threshold — a rule that belongs to the domain, not to
 * any one Product.
 */
export class StockAlertService {
  private readonly _lowStockThreshold: StockQuantity;

  constructor(lowStockThresholdUnits: number) {
    this._lowStockThreshold = StockQuantity.create(lowStockThresholdUnits);
  }

  /**
   * Returns all products whose current stock is at or below the threshold.
   */
  getLowStockProducts(products: Product[]): Product[] {
    return products.filter((product) => product.isLowStock(this._lowStockThreshold));
  }

  /**
   * Returns true when the given product needs restocking.
   */
  needsRestock(product: Product): boolean {
    return product.isLowStock(this._lowStockThreshold);
  }

  get threshold(): StockQuantity {
    return this._lowStockThreshold;
  }
}
