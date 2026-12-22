"use client";

export default function AuthError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="auth-page">
      <section className="auth-card" role="alert">
        <h1>Authentication unavailable</h1>
        <p>{error.message}</p>
        <button className="btn" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
