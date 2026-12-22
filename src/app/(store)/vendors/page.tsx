import Link from "next/link";
import { db } from "@/lib/db";

export const revalidate = 60;

export default async function VendorsPage() {
  const vendors = await db.vendor.findMany({
    where: { status: "APPROVED" },
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <main className="wrap">
      <p className="eyebrow">CAMPUS COMMUNITY</p>
      <h1>Meet the vendors</h1>
      <div className="grid">
        {vendors.map((vendor) => (
          <article className="card" key={vendor.id}>
            <h2>{vendor.name}</h2>
            <p>{vendor.description || "A local campus marketplace vendor."}</p>
            <p className="muted">{vendor._count.products} listings</p>
            <Link className="btn" href={`/vendors/${vendor.slug}`}>Visit store</Link>
          </article>
        ))}
      </div>
      {!vendors.length && <p className="card">No vendors are currently approved.</p>}
    </main>
  );
}