import { removeListing, removeReview } from "@/app/actions";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  await requireRole("ADMIN");
  const [orders, completedOrders, reviews, publishedProducts] = await Promise.all([
    db.order.count(),
    db.order.count({ where: { status: "COMPLETED" } }),
    db.review.findMany({
      include: { user: { select: { name: true } }, product: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.product.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, vendor: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
  ]);
  return (
    <>
      <h1>Platform reports</h1>
      <div className="grid">
        <article className="card"><h2>Total orders</h2><p>{orders}</p></article>
        <article className="card"><h2>Completed orders</h2><p>{completedOrders}</p></article>
      </div>
      <h2>Recent reviews</h2>
      {reviews.map((review) => (
        <article className="card" key={review.id}>
          <h3>{review.product.title} · {review.rating}/5</h3>
          <p>By {review.user.name}: {review.body}</p>
          <form action={removeReview}>
            <input name="reviewId" type="hidden" value={review.id} />
            <button className="btn btn--danger">Remove review</button>
          </form>
        </article>
      ))}
      <h2>Published listings</h2>
      {publishedProducts.map((product) => (
        <article className="card" key={product.id}>
          <h3>{product.title}</h3>
          <p>Vendor: {product.vendor.name}</p>
          <form action={removeListing}>
            <input name="productId" type="hidden" value={product.id} />
            <button className="btn btn--danger">Unpublish listing</button>
          </form>
        </article>
      ))}
    </>
  );
}
