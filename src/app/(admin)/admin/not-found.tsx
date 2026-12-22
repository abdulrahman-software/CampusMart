import Link from "next/link";

export default function AdminNotFound() {
  return <section className="card"><h1>Admin resource not found</h1><Link href="/admin">Back to dashboard</Link></section>;
}
