import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireRole("BUYER");
  const [user, orderCount, wishlistCount] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: session.userId }, select: { name: true } }),
    db.order.count({ where: { buyerId: session.userId } }),
    db.wishlistItem.count({ where: { userId: session.userId } }),
  ]);
  return (
    <>
      <h1>Welcome, {user.name}</h1>
      <div className="grid">
        <article className="card"><h2>Orders</h2><p>{orderCount} reservations and orders</p></article>
        <article className="card"><h2>Wishlist</h2><p>{wishlistCount} saved products</p></article>
      </div>
    </>
  );
}