"use client";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="wrap">
      <section className="card" role="alert">
        <h1>We could not load this page</h1>
        <p>{error.message || "An unexpected error occurred."}</p>
        <button className="btn" onClick={() => reset()}>Try again</button>
      </section>
    </main>
  );
}
