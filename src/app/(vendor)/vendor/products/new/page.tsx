import { db } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { ProductForm } from "../product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireRole("VENDOR");
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  return <><h1>Create a product</h1><ProductForm categories={categories} /></>;
}
