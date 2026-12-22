import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublicProducts } from "@/lib/catalogue";
import { ProductCard } from "../../_components/ProductCard";

export const revalidate = 60;
export const dynamicParams = true;

async function categoryAt(path: string) {
  return db.category.findUnique({ where: { path } });
}

export async function generateStaticParams() {
  const categories = await db.category.findMany({
    where: { parentId: null },
    select: { path: true },
  });
  return categories.map((category) => ({ path: category.path.split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}): Promise<Metadata> {
  const { path } = await params;
  const category = await categoryAt(path.join("/"));
  if (!category) notFound();
  return {
    title: category.name,
    description: `Browse campus products in ${category.name}.`,
    openGraph: { title: category.name, description: `Browse campus products in ${category.name}.` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const pathValue = path.join("/");
  const category = await categoryAt(pathValue);
  if (!category) notFound();
  const { items } = await getPublicProducts({ category: pathValue, sort: "newest" });
  return (
    <main className="wrap">
      <p className="eyebrow">CATEGORY</p>
      <h1>{category.name}</h1>
      {items.length ? (
        <div className="grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : <p className="card">No products in this category yet.</p>}
    </main>
  );
}
