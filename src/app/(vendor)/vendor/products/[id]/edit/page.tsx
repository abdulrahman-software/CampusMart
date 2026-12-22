import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { ProductForm } from "../../product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("VENDOR");
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findFirst({ where: { id, vendor: { ownerId: session.userId } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  return <><h1>Edit product</h1><ProductForm categories={categories} product={product} /></>;
}
