import Link from "next/link";
import { deleteProduct } from "@/app/actions";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function VendorProductsPage() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUniqueOrThrow({ where: { ownerId: session.userId } });
  const products = await db.product.findMany({
    where: { vendorId: vendor.id },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <header className="section-heading">
        <h1>Your products</h1>
        <Link className="btn" href="/vendor/products/new">Add product</Link>
      </header>
      {products.map((product) => (
        <article className="card product-row" key={product.id}>
          <div>
            <h2>{product.title}</h2>
            <p>{product.status.toLowerCase()} · {product.stock} in stock · PKR {(product.priceCents / 100).toLocaleString()}</p>
          </div>
          <div className="inline-form">
            <Link className="btn btn--secondary" href={`/vendor/products/${product.id}/edit`}>Edit</Link>
            <form action={deleteProduct}>
              <input name="productId" type="hidden" value={product.id} />
              <button className="btn btn--danger">Delete</button>
            </form>
          </div>
        </article>
      ))}
      {!products.length && <p className="card">You have not created any listings.</p>}
    </>
  );
}
