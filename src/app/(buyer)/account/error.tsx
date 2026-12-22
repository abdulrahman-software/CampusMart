"use client";

export default function AccountError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="card" role="alert">
      <h1>Could not load your account</h1>
      <p>{error.message}</p>
      <button className="btn" onClick={reset}>Try again</button>
    </section>
  );
}
