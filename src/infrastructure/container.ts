/**
 * Infrastructure — Dependency Injection Container
 *
 * Wires up concrete implementations with use cases.
 * This is the ONLY place in the codebase where infrastructure classes are
 * instantiated and injected into application use cases.
 *
 * Swap any repository for a real DB implementation here without touching
 * application or domain code.
 */

import { AdjustStock } from '@/application/use-cases/product/AdjustStock';
import { CreateProduct } from '@/application/use-cases/product/CreateProduct';
import { DeleteProduct } from '@/application/use-cases/product/DeleteProduct';
import { GetLowStockProducts } from '@/application/use-cases/product/GetLowStockProducts';
import { GetProduct } from '@/application/use-cases/product/GetProduct';
import { ListProducts } from '@/application/use-cases/product/ListProducts';
import { UpdateProduct } from '@/application/use-cases/product/UpdateProduct';

import { InMemoryCategoryRepository } from './repositories/InMemoryCategoryRepository';
import { InMemoryProductRepository } from './repositories/InMemoryProductRepository';

// ─── Repository singletons ────────────────────────────────────────────────────
// In a serverless (Next.js API Routes) context, module-level singletons persist
// across hot-reloads in development. For production, replace with a
// database-backed implementation.

const productRepository = new InMemoryProductRepository();
const categoryRepository = new InMemoryCategoryRepository();

// ─── Use Case factories ───────────────────────────────────────────────────────

export function makeCreateProduct(): CreateProduct {
  return new CreateProduct(productRepository);
}

export function makeGetProduct(): GetProduct {
  return new GetProduct(productRepository);
}

export function makeListProducts(): ListProducts {
  return new ListProducts(productRepository);
}

export function makeUpdateProduct(): UpdateProduct {
  return new UpdateProduct(productRepository);
}

export function makeAdjustStock(): AdjustStock {
  return new AdjustStock(productRepository);
}

export function makeDeleteProduct(): DeleteProduct {
  return new DeleteProduct(productRepository);
}

export function makeGetLowStockProducts(): GetLowStockProducts {
  return new GetLowStockProducts(productRepository);
}

// Expose for potential future use (e.g. category use cases)
export { categoryRepository };
