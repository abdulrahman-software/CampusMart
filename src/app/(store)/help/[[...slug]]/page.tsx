import Link from "next/link";
import { notFound } from "next/navigation";

const articles = [
  { slug: "orders", title: "Orders and reservations", body: "Sign in and open your account orders page to track reservations. Product stock is reserved atomically when an order is placed." },
  { slug: "selling", title: "Selling on CampusMart", body: "Register as a vendor and wait for platform approval. Approved vendors can create and publish campus listings." },
  { slug: "refunds", title: "Refunds and cancellations", body: "Contact the vendor through the campus student affairs office for help with a reservation or cancellation." },
];

export const revalidate = false;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: [] }, ...articles.map((article) => ({ slug: [article.slug] }))];
}

export default async function HelpPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  const article = slug.length ? articles.find((item) => item.slug === slug.join("/")) : null;
  if (slug.length && !article) notFound();
  return (
    <main className="wrap">
      <p className="eyebrow">CAMPUSMART SUPPORT</p>
      <h1>{article?.title ?? "Help centre"}</h1>
      {article ? <p className="lead">{article.body}</p> : (
        <ul className="help-topic-list">
          {articles.map((item) => <li key={item.slug}><Link href={`/help/${item.slug}`}>{item.title}</Link></li>)}
        </ul>
      )}
    </main>
  );
}