import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await requireRole("BUYER");
  const { orderId } = await params;
  const order = await db.order.findFirst({
    where: { id: orderId, buyerId: session.userId },
    include: { items: { include: { product: true } } },
  });
  if (!order) notFound();

  return (
    <>
      <h1>Order details</h1>
      <section className="card">
        <p>Reference: {order.id}</p>
        <p>Status: {order.status.toLowerCase()}</p>
        {order.items.map((item) => (
          <div className="order-line" key={item.id}>
            <span>{item.product.title} × {item.quantity}</span>
            <span>PKR {(item.unitPriceCents * item.quantity / 100).toLocaleString()}</span>
          </div>
        ))}
        <p className="price">Total: PKR {(order.totalCents / 100).toLocaleString()}</p>
      </section>
    </>
  );
}
