/**
 * Page — Home / Dashboard
 *
 * Server Component. Renders one card per active branch with the total of
 * its expenses for the current calendar month. `force-dynamic` disables
 * Next.js static caching so every request runs the use case and reads
 * fresh data from the repository.
 */

import { makeGetBranchMonthlyExpenseSummary } from '@/interfaces/http/container';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage(): Promise<JSX.Element> {
  const summaries = await makeGetBranchMonthlyExpenseSummary().execute();
  const monthLabel = new Date().toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <section className="page-header">
        <h1>Dashboard — Gastos del mes</h1>
        <span style={{ color: '#64748b', textTransform: 'capitalize' }}>{monthLabel}</span>
      </section>

      <div className="stats-grid" data-testid="branch-cards">
        {summaries.map((s) => (
          <article key={s.branchId} className="stat-card" data-testid="branch-card">
            <div className="stat-label" data-testid="branch-name">
              {s.branchName}
            </div>
            <div className="stat-value" data-testid="branch-total">
              {formatMoney(s.totalCents, s.currency)}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function formatMoney(cents: number, currency: string): string {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}
