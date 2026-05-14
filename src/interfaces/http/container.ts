/**
 * Interfaces Layer — Use Case Locator
 *
 * Re-exports the factory functions from infrastructure/container so that
 * route handlers and pages import from the interfaces layer only,
 * respecting the dependency rule: interfaces → application (not infrastructure).
 *
 * This thin façade is the single crossing point between the interfaces and
 * infrastructure layers; it contains no logic — only re-exports.
 */

export {
  makeAdjustStock,
  makeCreateProduct,
  makeDeleteProduct,
  makeGetBranchMonthlyExpenseSummary,
  makeGetLowStockProducts,
  makeGetProduct,
  makeListProducts,
  makeUpdateProduct,
} from '@/infrastructure/container';
