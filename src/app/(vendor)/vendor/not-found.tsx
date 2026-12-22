import Link from "next/link";

export default function VendorNotFound() {
  return <section className="card"><h1>Vendor resource not found</h1><Link href="/vendor/dashboard">Back to dashboard</Link></section>;
}
