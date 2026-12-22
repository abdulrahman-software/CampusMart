import Link from "next/link";
import { logout } from "@/app/actions";
import { requireRole } from "@/lib/session";

export default async function VendorLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole("VENDOR");
  return (
    <main className="account-shell">
      <aside aria-label="Vendor navigation" className="account-sidebar">
        <h2>Vendor studio</h2>
        <Link href="/vendor/dashboard">Dashboard</Link>
        <Link href="/vendor/products">Products</Link>
        <Link href="/vendor/orders">Orders</Link>
        <form action={logout}><button className="text-button">Sign out</button></form>
      </aside>
      <section className="account-content">{children}</section>
    </main>
  );
}
