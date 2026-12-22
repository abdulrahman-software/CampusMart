import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await requireRole("BUYER");
  const orders = await db.order.findMany({
    where: { buyerId: session.userId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <h1>My orders</h1>
      {orders.map((order) => (
        <article className="card order-card" key={order.id}>
          <div>
            <h2><Link href={`/account/orders/${order.id}`}>Order {order.id}</Link></h2>
            <p>{order.status.toLowerCase()} · {order.items.length} item(s)</p>
            <p className="price">PKR {(order.totalCents / 100).toLocaleString()}</p>
          </div>
        </article>
      ))}
      {!orders.length && <p className="card">You do not have any orders yet.</p>}
    </>
  );
}