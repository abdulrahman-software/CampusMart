import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireRole("ADMIN");
  const [users, vendors, products, orders] = await Promise.all([
    db.user.count(),
    db.vendor.count(),
    db.product.count(),
    db.order.count(),
  ]);
  return (
    <>
      <p className="eyebrow">PLATFORM OVERVIEW</p>
      <h1>Admin dashboard</h1>
      <div className="grid">
        <article className="card"><h2>Users</h2><p>{users}</p></article>
        <article className="card"><h2>Vendors</h2><p>{vendors}</p></article>
        <article className="card"><h2>Products</h2><p>{products}</p></article>
        <article className="card"><h2>Orders</h2><p>{orders}</p></article>
      </div>
    </>
  );
}
