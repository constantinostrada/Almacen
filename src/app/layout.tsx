import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { SiteChrome } from './_components/SiteChrome';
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
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
