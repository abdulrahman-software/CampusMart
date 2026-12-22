import Link from "next/link";
import { decodeCatalogueCursor, getPublicProducts, catalogueQuerySchema } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { ProductCard } from "../_components/ProductCard";

export const revalidate = 60;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const raw = await searchParams;
  const parsed = catalogueQuerySchema.safeParse({
    q: typeof raw.q === "string" ? raw.q : undefined,
    category: typeof raw.category === "string" ? raw.category : undefined,
    min: typeof raw.min === "string" ? Number(raw.min) : undefined,
    max: typeof raw.max === "string" ? Number(raw.max) : undefined,
    sort: typeof raw.sort === "string" ? raw.sort : undefined,
    cursor: typeof raw.cursor === "string" ? raw.cursor : undefined,
  });
  if (!parsed.success) {
    return <main className="wrap"><h1>Marketplace</h1><p role="alert">One or more filters are invalid.</p></main>;
  }
  const filters = parsed.data;
  if (filters.cursor && !decodeCatalogueCursor(filters.cursor, filters.sort)) {
    return <main className="wrap"><h1>Marketplace</h1><p role="alert">This page cursor is invalid. Return to the first page.</p><Link href="/products">Restart search</Link></main>;
  }
  const { items, nextCursor } = await getPublicProducts({
    ...filters,
    min: filters.min === undefined ? undefined : filters.min * 100,
    max: filters.max === undefined ? undefined : filters.max * 100,
  });
  const categories = await db.category.findMany({
    where: { parentId: null },
    select: { name: true, path: true },
    orderBy: { name: "asc" },
  });
  const nextParams = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (key !== "cursor" && typeof value === "string") nextParams.set(key, value);
  }
  if (nextCursor) nextParams.set("cursor", nextCursor);

  return (
    <main className="wrap">
      <header className="page-heading">
        <p className="eyebrow">CAMPUS MARKETPLACE</p>
        <h1>Find something great</h1>
      </header>
      <form className="filter-form" method="get">
        <label>
          Search
          <input className="input" name="q" defaultValue={filters.q} maxLength={100} />
        </label>
        <label>
          Category
          <select className="input" name="category" defaultValue={filters.category ?? ""}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.path} value={category.path}>{category.name}</option>)}
          </select>
        </label>
        <label>
          Min price (PKR)
          <input className="input" name="min" type="number" min="0" step="1" defaultValue={filters.min} />
        </label>
        <label>
          Max price (PKR)
          <input className="input" name="max" type="number" min="0" step="1" defaultValue={filters.max} />
        </label>
        <label>
          Sort
          <select className="input" name="sort" defaultValue={filters.sort}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
        <button className="btn" type="submit">Apply filters</button>
      </form>

      {items.length ? (
        <div className="grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <p className="card">No products match these filters.</p>
      )}
      {nextCursor && (
        <nav aria-label="Catalogue pages" className="pagination">
          <Link className="btn" href={`/products?${nextParams.toString()}`}>Next products</Link>
        </nav>
      )}
    </main>
  );
}