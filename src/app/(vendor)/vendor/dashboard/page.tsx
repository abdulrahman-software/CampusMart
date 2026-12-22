import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function VendorDashboardPage() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) return <section className="card"><h1>Vendor profile missing</h1><p>Contact the platform administrator.</p></section>;

  const [products, completedOrders] = await Promise.all([
    db.product.count({ where: { vendorId: vendor.id } }),
    db.orderItem.findMany({
      where: { product: { vendorId: vendor.id }, order: { status: "COMPLETED" } },
      select: { quantity: true, unitPriceCents: true },
    }),
  ]);
  const salesCents = completedOrders.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
  return (
    <>
      <p className="eyebrow">VENDOR DASHBOARD</p>
      <h1>Welcome, {vendor.name}</h1>
      {vendor.status !== "APPROVED" && (
        <p className="notice" role="status">Your vendor account is {vendor.status.toLowerCase()}. Listings remain unpublished until approval.</p>
      )}
      <div className="grid">
        <article className="card"><h2>Products</h2><p>{products} listings</p></article>
        <article className="card"><h2>Completed sales</h2><p>PKR {(salesCents / 100).toLocaleString()}</p></article>
      </div>
      <Link className="btn" href="/vendor/products/new">Add a product</Link>
    </>
  );
}
