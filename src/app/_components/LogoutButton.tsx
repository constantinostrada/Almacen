/**
 * Component — LogoutButton
 *
 * Client-side button that calls the logout endpoint and navigates to
 * `/login`. Kept alongside the layout because it is a presentational
 * concern of the shell, not a reusable domain component.
 */

'use client';

import { useState } from 'react';

export function LogoutButton(): JSX.Element {
  const [busy, setBusy] = useState(false);

  async function handleLogout(): Promise<void> {
    setBusy(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Even if the request fails, redirect to /login — the middleware
      // will enforce auth on the next navigation.
    } finally {
      window.location.assign('/login');
    }
  }

  return (
    <button
      type="button"
      onClick={(): void => {
        void handleLogout();
      }}
      disabled={busy}
      style={{
        background: 'transparent',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text-muted)',
        padding: '0.35rem 0.85rem',
        borderRadius: 'var(--radius)',
        fontWeight: 500,
        fontSize: '0.85rem',
        cursor: busy ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
      }}
    >
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  );
}
