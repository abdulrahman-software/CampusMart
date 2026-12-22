import Link from "next/link";
import { db } from "@/lib/db";
import { toggleWishlist } from "@/app/actions";
import { requireRole } from "@/lib/session";
import { ProductCard } from "../../../(store)/_components/ProductCard";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await requireRole("BUYER");
  const items = await db.wishlistItem.findMany({
    where: { userId: session.userId },
    include: {
      product: { include: { vendor: true, images: { orderBy: { position: "asc" }, take: 1 } } },
    },
    orderBy: { product: { createdAt: "desc" } },
  });
  return (
    <>
      <h1>Wishlist</h1>
      {items.length ? (
        <div className="grid">
          {items.map(({ product }) => (
            <div key={product.id}>
              <ProductCard product={product} />
              <form action={toggleWishlist}>
                <input name="productId" type="hidden" value={product.id} />
                <button className="btn btn--secondary">Remove from wishlist</button>
              </form>
            </div>
          ))}
        </div>
      ) : (
        <section className="card"><p>Your wishlist is empty.</p><Link href="/products">Browse products</Link></section>
      )}
    </>
  );
}
