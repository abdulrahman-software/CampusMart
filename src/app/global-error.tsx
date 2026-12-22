"use client";

import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main className="wrap">
          <section className="card" role="alert">
            <h1>Something went wrong</h1>
            <p>{error.message || "An unexpected error occurred."}</p>
            <button className="btn" onClick={() => reset()}>Try again</button>
          </section>
        </main>
      </body>
    </html>
  );
}
