import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const [products, vendors, categories] = await Promise.all([
    db.product.findMany({
      where: { status: "PUBLISHED", vendor: { status: "APPROVED" } },
      select: { id: true, updatedAt: true },
      take: 45_000,
    }),
    db.vendor.findMany({ where: { status: "APPROVED" }, select: { slug: true, id: true } }),
    db.category.findMany({ select: { path: true } }),
  ]);
  return [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    ...products.map((product) => ({
      url: `${baseUrl}/products/${product.id}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...vendors.map((vendor) => ({
      url: `${baseUrl}/vendors/${vendor.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...categories.map((category) => ({
      url: `${baseUrl}/categories/${category.path}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}