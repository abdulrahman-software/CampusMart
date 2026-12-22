import Image from "next/image";
import Link from "next/link";

type ProductCardProps = {
  product: {
    id: string;
    title: string;
    priceCents: number;
    vendor: { name: string };
    images: { url: string }[];
  };
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="card product-card">
      <Link href={`/products/${product.id}`} className="product-card__image">
        {product.images[0] ? (
          <Image
            src={product.images[0].url}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <span aria-hidden="true">🛍️</span>
        )}
      </Link>
      <div className="product-card__content">
        <h2><Link href={`/products/${product.id}`}>{product.title}</Link></h2>
        <p className="muted">{product.vendor.name}</p>
        <p className="price">PKR {(product.priceCents / 100).toLocaleString()}</p>
      </div>
    </article>
  );
}
