import Link from "next/link";
import { logout } from "@/app/actions";
import { requireRole } from "@/lib/session";

export default async function BuyerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole("BUYER");
  return (
    <main className="account-shell">
      <aside aria-label="Buyer navigation" className="account-sidebar">
        <h2>My account</h2>
        <Link href="/account">Overview</Link>
        <Link href="/account/orders">Orders</Link>
        <Link href="/account/wishlist">Wishlist</Link>
        <form action={logout}><button className="text-button">Sign out</button></form>
      </aside>
      <section className="account-content">{children}</section>
    </main>
  );
}