import Link from "next/link";
import { logout } from "@/app/actions";
import { requireRole } from "@/lib/session";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole("ADMIN");
  return (
    <main className="account-shell">
      <aside aria-label="Admin navigation" className="account-sidebar">
        <h2>Administration</h2>
        <Link href="/admin">Overview</Link>
        <Link href="/admin/vendors">Vendors</Link>
        <Link href="/admin/reports">Reports</Link>
        <form action={logout}><button className="text-button">Sign out</button></form>
      </aside>
      <section className="account-content">{children}</section>
    </main>
  );
}
