"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="card" role="alert"><h1>Administration unavailable</h1><p>{error.message}</p><button className="btn" onClick={reset}>Try again</button></section>;
}
