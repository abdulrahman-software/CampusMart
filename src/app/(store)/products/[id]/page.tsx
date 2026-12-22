import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicProduct } from "@/lib/catalogue";
import { reserve, toggleWishlist } from "@/app/actions";
import { LiveStock } from "../../_components/LiveStock";
import { ReviewList } from "../../_components/ReviewList";

export const revalidate = 60;

async function productById(id: string) {
  const product = await getPublicProduct(id);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await productById(id);
  const image = product.images[0]?.url;
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 160),
      images: image ? [image] : [],
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await productById(id);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((image) => new URL(image.url, appUrl).toString()),
    sku: product.id,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: (product.priceCents / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${appUrl}/products/${product.id}`,
    },
  };

  return (
    <main className="wrap">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link href="/products">Marketplace</Link> / <Link href={`/categories/${product.category.path}`}>{product.category.name}</Link>
      </nav>
      <article className="product-detail">
        <div className="product-detail__media">
          {product.images[0] ? (
            <Image
              alt={product.title}
              className="product-detail__image"
              height={720}
              priority
              src={product.images[0].url}
              width={960}
            />
          ) : <div aria-label="No product image" className="product-image-placeholder">CampusMart</div>}
        </div>
        <div className="product-detail__content">
          <p className="eyebrow">{product.category.name}</p>
          <h1>{product.title}</h1>
          <p>{product.description}</p>
          <p className="price">PKR {(product.priceCents / 100).toLocaleString()}</p>
          <p>Sold by <Link href={`/vendors/${product.vendor.slug}`}>{product.vendor.name}</Link></p>
          <LiveStock initialStock={product.stock} productId={product.id} />
          <form action={reserve}>
            <input name="productId" type="hidden" value={product.id} />
            <button className="btn" disabled={product.stock < 1}>Reserve</button>
          </form>
          <form action={toggleWishlist} className="inline-form">
            <input name="productId" type="hidden" value={product.id} />
            <button className="btn btn--secondary" type="submit">Add to wishlist</button>
          </form>
        </div>
      </article>
      {product.images.length > 1 && (
        <div aria-label="More product images" className="product-gallery">
          {product.images.slice(1).map((image) => (
            <Image alt={`${product.title} additional view`} height={240} key={image.id} src={image.url} width={320} />
          ))}
        </div>
      )}
      <section className="card">
        <h2>Customer reviews</h2>
        <Suspense fallback={<p aria-busy="true">Loading reviews…</p>}>
          <ReviewList productId={product.id} />
        </Suspense>
      </section>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        type="application/ld+json"
      />
    </main>
  );
}