"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="admin-panel" role="alert">
      <p className="admin-eyebrow">Dashboard error</p>
      <h1>We could not load this section.</h1>
      <p className="admin-empty">Check the database connection and try again.</p>
      <button className="admin-primary-button" onClick={reset} type="button">
        Try again
      </button>
    </section>
  );
}
