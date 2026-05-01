/**
 * Page — /products
 *
 * Server Component: paginated product listing.
 */

import { makeListProducts } from '@/interfaces/http/container';

interface ProductsPageProps {
  searchParams: { page?: string; pageSize?: string };
}

export const metadata = {
  title: 'Products — Almacen',
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps): Promise<JSX.Element> {
  const page = searchParams.page ? Number(searchParams.page) : 1;
  const pageSize = searchParams.pageSize ? Number(searchParams.pageSize) : 20;

  const result = await makeListProducts().execute({ page, pageSize });

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        <a href="/products/new" className="btn btn-primary">
          + New Product
        </a>
      </div>

      {result.items.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">📭</div>
          <p>No products yet. Add your first product to get started.</p>
          <br />
          <a href="/products/new" className="btn btn-primary">
            + Add Product
          </a>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <a href={`/products/${product.id}`}>{product.name}</a>
                    </td>
                    <td>
                      <code>{product.sku}</code>
                    </td>
                    <td>
                      {(product.priceAmountInCents / 100).toFixed(2)} {product.priceCurrency}
                    </td>
                    <td>{product.stockQuantity}</td>
                    <td>
                      {product.stockQuantity <= 5 ? (
                        <span className="badge badge-warning">Low</span>
                      ) : (
                        <span className="badge badge-success">OK</span>
                      )}
                    </td>
                    <td>
                      <a href={`/products/${product.id}`}>View</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.totalPages > 1 && (
            <div
              style={{
                marginTop: '1rem',
                display: 'flex',
                gap: '0.5rem',
                justifyContent: 'flex-end',
              }}
            >
              {page > 1 && (
                <a
                  href={`/products?page=${page - 1}&pageSize=${pageSize}`}
                  className="btn"
                  style={{ background: '#e2e8f0', color: '#1e293b' }}
                >
                  ← Prev
                </a>
              )}
              <span style={{ padding: '0.5rem 1rem', color: '#64748b' }}>
                Page {result.page} of {result.totalPages}
              </span>
              {page < result.totalPages && (
                <a
                  href={`/products?page=${page + 1}&pageSize=${pageSize}`}
                  className="btn"
                  style={{ background: '#e2e8f0', color: '#1e293b' }}
                >
                  Next →
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
