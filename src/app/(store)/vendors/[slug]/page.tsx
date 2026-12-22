import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductCard } from "../../_components/ProductCard";

export const revalidate = 60;

async function findVendor(slug: string) {
  const vendor = await db.vendor.findUnique({
    where: { slug },
    include: {
      products: {
        where: { status: "PUBLISHED" },
        include: { vendor: true, images: { orderBy: { position: "asc" }, take: 1 } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!vendor || vendor.status !== "APPROVED") notFound();
  return vendor;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await findVendor(slug);
  return {
    title: vendor.name,
    description: vendor.description || `Shop campus products from ${vendor.name}.`,
    openGraph: { title: vendor.name, description: vendor.description || `Shop ${vendor.name}.` },
  };
}

export default async function VendorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vendor = await findVendor(slug);
  return (
    <main className="wrap">
      <p className="eyebrow">CAMPUS VENDOR</p>
      <h1>{vendor.name}</h1>
      <p className="lead">{vendor.description}</p>
      <h2>Products</h2>
      {vendor.products.length ? (
        <div className="grid">{vendor.products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : <p className="card">This vendor has no published products yet.</p>}
    </main>
  );
}