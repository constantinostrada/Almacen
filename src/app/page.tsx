/**
 * Page — Home / Dashboard
 *
 * Server Component: renders the landing page with quick-action cards.
 * Data is fetched server-side via use cases through the interfaces container.
 */

import { makeGetLowStockProducts, makeListProducts } from '@/interfaces/http/container';

export default async function HomePage(): Promise<JSX.Element> {
  const [inventory, lowStock] = await Promise.all([
    makeListProducts().execute({ pageSize: 1 }),
    makeGetLowStockProducts().execute({}),
  ]);

  return (
    <div>
      <section className="hero">
        <h1>📦 Almacen</h1>
        <p>Warehouse inventory management — simple, fast, and reliable.</p>
        <div className="hero-actions">
          <a href="/products" className="btn btn-primary">
            View All Products
          </a>
          <a
            href="/products/new"
            className="btn"
            style={{ background: '#e2e8f0', color: '#1e293b' }}
          >
            + Add Product
          </a>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{inventory.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock Alerts</div>
          <div
            className="stat-value"
            style={{ color: lowStock.length > 0 ? '#f59e0b' : '#22c55e' }}
          >
            {lowStock.length}
          </div>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>⚠️ Low Stock Products</h2>
          <ul
            style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            {lowStock.map((p) => (
              <li key={p.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <a href={`/products/${p.id}`}>{p.name}</a>
                <span className="badge badge-warning">{p.stockQuantity} units</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
