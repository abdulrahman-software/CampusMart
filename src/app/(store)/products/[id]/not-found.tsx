import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="wrap">
      <section className="card">
        <h1>Product not found</h1>
        <p>This product may have been removed or is no longer listed.</p>
        <Link className="btn" href="/products">Back to marketplace</Link>
      </section>
    </main>
  );
}