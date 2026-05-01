/**
 * Page — 404 Not Found
 *
 * Displayed when Next.js calls `notFound()` or no route matches.
 */

export default function NotFoundPage(): JSX.Element {
  return (
    <div className="empty-state" style={{ paddingTop: '6rem' }}>
      <div className="empty-state-icon">🔍</div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>404 — Not Found</h1>
      <p>The page or resource you&apos;re looking for doesn&apos;t exist.</p>
      <br />
      <a href="/" className="btn btn-primary">
        ← Back to Dashboard
      </a>
    </div>
  );
}
