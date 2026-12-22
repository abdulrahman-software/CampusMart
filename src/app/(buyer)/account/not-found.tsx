import Link from "next/link";

export default function BuyerNotFound() {
  return <section className="card"><h1>Order not found</h1><p>This order does not belong to your account or no longer exists.</p><Link href="/account/orders">Back to orders</Link></section>;
}
