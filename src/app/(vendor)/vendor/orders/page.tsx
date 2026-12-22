import { updateOrderStatus } from "@/app/actions";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function VendorOrdersPage() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUniqueOrThrow({ where: { ownerId: session.userId } });
  const orders = await db.order.findMany({
    where: { items: { some: { product: { vendorId: vendor.id } } } },
    include: { buyer: { select: { name: true } }, items: { where: { product: { vendorId: vendor.id } }, include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <h1>Incoming orders</h1>
      {orders.map((order) => (
        <article className="card" key={order.id}>
          <h2>Order {order.id}</h2>
          <p>Buyer: {order.buyer.name} · Status: {order.status.toLowerCase()}</p>
          {order.items.map((item) => <p key={item.id}>{item.product.title} × {item.quantity}</p>)}
          <form action={updateOrderStatus} className="inline-form">
            <input name="orderId" type="hidden" value={order.id} />
            <select aria-label={`Update status for order ${order.id}`} className="input" defaultValue={order.status === "RESERVED" ? "CONFIRMED" : order.status} name="status">
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button className="btn">Update status</button>
          </form>
        </article>
      ))}
      {!orders.length && <p className="card">No orders yet.</p>}
    </>
  );
}
