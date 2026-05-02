/**
 * Component — SiteChrome
 *
 * Client wrapper that renders the header and footer for every page except
 * `/login`, which uses a minimal, chrome-less shell. Keeping this logic in
 * one place avoids a separate route-group layout.
 */

'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { LogoutButton } from './LogoutButton';

interface SiteChromeProps {
  children: ReactNode;
}

export function SiteChrome({ children }: SiteChromeProps): JSX.Element {
  const pathname = usePathname();
  const isAuthRoute = pathname === '/login';

  if (isAuthRoute) {
    return (
      <main className="site-main">
        <div className="container">{children}</div>
      </main>
    );
  }

  return (
    <>
      <header className="site-header">
        <div className="container">
          <a href="/" className="site-logo">
            📦 Almacen
          </a>
          <nav className="site-nav">
            <a href="/products">Products</a>
            <a href="/products/low-stock">Low Stock</a>
            <LogoutButton />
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
    </>
  );
}
