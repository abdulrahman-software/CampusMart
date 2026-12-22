import { unstable_cache } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";

export const catalogueQueryFields = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(200).optional(),
  min: z.coerce.number().int().min(0).optional(),
  max: z.coerce.number().int().min(0).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).default("newest"),
  cursor: z.string().max(500).optional(),
});

export const catalogueQuerySchema = catalogueQueryFields.refine(
  (query) => query.min === undefined || query.max === undefined || query.min <= query.max,
  { message: "Minimum price cannot exceed maximum price." },
);

export type CatalogueQuery = z.infer<typeof catalogueQuerySchema>;

type CatalogueCursor = {
  id: string;
  createdAt: string;
  priceCents: number;
  sort: CatalogueQuery["sort"];
};

export function encodeCatalogueCursor(cursor: CatalogueCursor) {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeCatalogueCursor(value: string | undefined, sort: CatalogueQuery["sort"]) {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    const result = z.object({
      id: z.string().min(1),
      createdAt: z.string().datetime(),
      priceCents: z.number().int().nonnegative(),
      sort: z.enum(["newest", "price-asc", "price-desc"]),
    }).safeParse(parsed);
    if (!result.success || result.data.sort !== sort) return null;
    return result.data;
  } catch {
    return null;
  }
}

export async function getPublicProducts(query: CatalogueQuery, take = 30) {
  const cachedQuery = unstable_cache(
    async (
      q: string,
      category: string,
      min: number | null,
      max: number | null,
      sort: CatalogueQuery["sort"],
      cursorValue: string,
      pageSize: number,
    ) => {
      const cursor = decodeCatalogueCursor(cursorValue || undefined, sort);
      const where = {
        status: "PUBLISHED" as const,
        vendor: { status: "APPROVED" as const },
        ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
        ...(category ? { category: { path: { startsWith: category } } } : {}),
        ...(min !== null || max !== null
          ? {
              priceCents: {
                ...(min !== null ? { gte: min } : {}),
                ...(max !== null ? { lte: max } : {}),
              },
            }
          : {}),
        ...(cursor
          ? {
              OR:
                sort === "newest"
                  ? [
                      { createdAt: { lt: new Date(cursor.createdAt) } },
                      { createdAt: new Date(cursor.createdAt), id: { lt: cursor.id } },
                    ]
                  : sort === "price-asc"
                    ? [
                        { priceCents: { gt: cursor.priceCents } },
                        { priceCents: cursor.priceCents, id: { gt: cursor.id } },
                      ]
                    : [
                        { priceCents: { lt: cursor.priceCents } },
                        { priceCents: cursor.priceCents, id: { lt: cursor.id } },
                      ],
            }
          : {}),
      };
      const orderBy =
        sort === "newest"
          ? [{ createdAt: "desc" as const }, { id: "desc" as const }]
          : sort === "price-asc"
            ? [{ priceCents: "asc" as const }, { id: "asc" as const }]
            : [{ priceCents: "desc" as const }, { id: "desc" as const }];
      const products = await db.product.findMany({
        where,
        include: { vendor: true, category: true, images: { orderBy: { position: "asc" }, take: 1 } },
        orderBy,
        take: pageSize + 1,
      });
      return products.map(({ createdAt, ...product }) => ({
        ...product,
        createdAt: createdAt.toISOString(),
      }));
    },
    ["campusmart-public-products-v1"],
    { revalidate: 60, tags: ["products"] },
  );

  const items = await cachedQuery(
    query.q ?? "",
    query.category ?? "",
    query.min ?? null,
    query.max ?? null,
    query.sort,
    query.cursor ?? "",
    take,
  );
  const hasMore = items.length > take;
  const pageItems = hasMore ? items.slice(0, take) : items;
  const last = pageItems.at(-1);
  return {
    items: pageItems,
    nextCursor:
      hasMore && last
        ? encodeCatalogueCursor({
            id: last.id,
            createdAt: last.createdAt,
            priceCents: last.priceCents,
            sort: query.sort,
          })
        : null,
  };
}

export async function getPublicProduct(id: string) {
  const cachedProduct = unstable_cache(
    () =>
      db.product.findFirst({
        where: { id, status: "PUBLISHED", vendor: { status: "APPROVED" } },
        include: {
          vendor: true,
          category: true,
          images: { orderBy: { position: "asc" } },
          _count: { select: { reviews: true } },
        },
      }),
    [`campusmart-product-v1-${id}`],
    { revalidate: 60, tags: ["products", `product:${id}`] },
  );
  return cachedProduct();
}

export async function getProductReviews(productId: string) {
  return db.review.findMany({
    where: { productId },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}

export function dollarsToCents(value: string) {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}
