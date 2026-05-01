import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: 'Almacen',
  description: 'Warehouse inventory management system built with Next.js and Clean Architecture.',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps): JSX.Element {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container">
            <a href="/" className="site-logo">
              📦 Almacen
            </a>
            <nav className="site-nav">
              <a href="/products">Products</a>
              <a href="/products/low-stock">Low Stock</a>
            </nav>
          </div>
        </header>

        <main className="site-main">
          <div className="container">{children}</div>
        </main>

        <footer className="site-footer">
          <div className="container">
            <p>Almacen — Warehouse Inventory Management</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
