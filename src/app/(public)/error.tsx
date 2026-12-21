"use client";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="page-section content-error" role="alert">
      <p className="eyebrow">A brief pause</p>
      <h1>This page could not be loaded.</h1>
      <p>Please try again in a moment.</p>
      <button className="button button-primary" onClick={reset} type="button">
        Try again
      </button>
    </section>
  );
}
