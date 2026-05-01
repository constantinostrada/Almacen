/**
 * Page — /products/low-stock
 *
 * Server Component: displays all products below the stock threshold.
 */

import { makeGetLowStockProducts } from '@/interfaces/http/container';

export const metadata = {
  title: 'Low Stock — Almacen',
};

interface LowStockPageProps {
  searchParams: { threshold?: string };
}

export default async function LowStockPage({
  searchParams,
}: LowStockPageProps): Promise<JSX.Element> {
  const threshold = searchParams.threshold ? Number(searchParams.threshold) : 5;
  const products = await makeGetLowStockProducts().execute({ threshold });

  return (
    <div>
      <div className="page-header">
        <div>
          <a href="/products" style={{ color: '#64748b', fontSize: '0.9rem' }}>
            ← Back to Products
          </a>
          <h1 style={{ marginTop: '0.5rem' }}>⚠️ Low Stock Products</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
            Threshold: ≤ {threshold} units
          </span>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">✅</div>
          <p>All products are well-stocked. No alerts at threshold {threshold}.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <a href={`/products/${product.id}`}>{product.name}</a>
                    </td>
                    <td>
                      <code>{product.sku}</code>
                    </td>
                    <td>
                      <span className="badge badge-warning">{product.stockQuantity} units</span>
                    </td>
                    <td>
                      {(product.priceAmountInCents / 100).toFixed(2)} {product.priceCurrency}
                    </td>
                    <td>
                      <a href={`/products/${product.id}`}>View →</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
