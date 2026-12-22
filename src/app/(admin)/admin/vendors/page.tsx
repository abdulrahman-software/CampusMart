import { moderateVendor } from "@/app/actions";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminVendorsPage() {
  await requireRole("ADMIN");
  const vendors = await db.vendor.findMany({
    include: { owner: { select: { email: true, name: true } }, _count: { select: { products: true } } },
    orderBy: { status: "asc" },
  });
  return (
    <>
      <h1>Vendor moderation</h1>
      {vendors.map((vendor) => (
        <article className="card" key={vendor.id}>
          <h2>{vendor.name}</h2>
          <p>{vendor.owner.name} · {vendor.owner.email} · {vendor._count.products} listings</p>
          <p>Status: {vendor.status.toLowerCase()}</p>
          <form action={moderateVendor} className="inline-form">
            <input name="vendorId" type="hidden" value={vendor.id} />
            <select aria-label={`Status for ${vendor.name}`} className="input" defaultValue={vendor.status} name="status">
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <button className="btn">Save status</button>
          </form>
        </article>
      ))}
    </>
  );
}
