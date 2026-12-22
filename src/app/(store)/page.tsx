import Link from "next/link";
import { getPublicProducts } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { ProductCard } from "./_components/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [{ items }, categories] = await Promise.all([
    getPublicProducts({ sort: "newest" }, 8),
    db.category.findMany({
      where: { parentId: null },
      select: { name: true, path: true },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <main className="wrap">
      <section className="hero">
        <p className="eyebrow">CAMPUS COMMUNITY MARKETPLACE</p>
        <h1>Great finds, right around your campus.</h1>
        <p>Buy, sell, and discover products from student societies and campus vendors.</p>
        <Link className="btn" href="/products">Explore marketplace</Link>
      </section>
      <section aria-labelledby="featured-title">
        <div className="section-heading">
          <h2 id="featured-title">Featured products</h2>
          <Link href="/products">Browse all</Link>
        </div>
        {items.length ? (
          <div className="grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        ) : (
          <p className="card">No products have been published yet.</p>
        )}
      </section>
      <section aria-labelledby="categories-title">
        <h2 id="categories-title">Shop by category</h2>
        <div className="category-list">
          {categories.map((category) => (
            <Link className="category-chip" href={`/categories/${category.path}`} key={category.path}>
              {category.name}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}