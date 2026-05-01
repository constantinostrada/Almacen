/**
 * Page — /products/[id]
 *
 * Server Component: single product detail view.
 */

import { notFound } from 'next/navigation';

import { ProductNotFoundException } from '@/domain/exceptions/ProductNotFoundException';
import { makeGetProduct } from '@/interfaces/http/container';

interface ProductDetailPageProps {
  params: { id: string };
}

export const metadata = {
  title: 'Product Detail — Almacen',
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps): Promise<JSX.Element> {
  let product;
  try {
    product = await makeGetProduct().execute({ id: params.id });
  } catch (error) {
    if (error instanceof ProductNotFoundException) {
      notFound();
    }
    throw error;
  }

  const price = (product.priceAmountInCents / 100).toFixed(2);
  const isLow = product.stockQuantity <= 5;

  return (
    <div>
      <div className="page-header">
        <div>
          <a href="/products" style={{ color: '#64748b', fontSize: '0.9rem' }}>
            ← Back to Products
          </a>
          <h1 style={{ marginTop: '0.5rem' }}>{product.name}</h1>
        </div>
        <a href={`/products/${product.id}/edit`} className="btn btn-primary">
          Edit
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2
            style={{
              marginBottom: '1rem',
              fontSize: '1rem',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Details
          </h2>
          <dl
            style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem 1.5rem' }}
          >
            <dt style={{ fontWeight: 600, color: '#64748b' }}>SKU</dt>
            <dd>
              <code>{product.sku}</code>
            </dd>
            <dt style={{ fontWeight: 600, color: '#64748b' }}>Description</dt>
            <dd>{product.description || '—'}</dd>
            <dt style={{ fontWeight: 600, color: '#64748b' }}>Price</dt>
            <dd>
              {price} {product.priceCurrency}
            </dd>
            <dt style={{ fontWeight: 600, color: '#64748b' }}>Created</dt>
            <dd>{new Date(product.createdAt).toLocaleDateString()}</dd>
            <dt style={{ fontWeight: 600, color: '#64748b' }}>Updated</dt>
            <dd>{new Date(product.updatedAt).toLocaleDateString()}</dd>
          </dl>
        </div>

        <div className="card">
          <h2
            style={{
              marginBottom: '1rem',
              fontSize: '1rem',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Stock
          </h2>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}
          >
            <span style={{ fontSize: '3rem', fontWeight: 800 }}>{product.stockQuantity}</span>
            <div>
              <div>units in stock</div>
              {isLow ? (
                <span className="badge badge-warning">⚠️ Low Stock</span>
              ) : (
                <span className="badge badge-success">✓ In Stock</span>
              )}
            </div>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Use the REST API to adjust stock levels:
          </p>
          <pre
            style={{
              background: '#f1f5f9',
              borderRadius: '6px',
              padding: '0.75rem',
              fontSize: '0.8rem',
              marginTop: '0.5rem',
              overflowX: 'auto',
            }}
          >
            {`PATCH /api/products/${product.id}/stock\n{ "quantityDelta": 10 }`}
          </pre>
        </div>
      </div>
    </div>
  );
}
