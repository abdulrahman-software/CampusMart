import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { catalogueQueryFields, decodeCatalogueCursor, getPublicProducts } from "@/lib/catalogue";
import { withRequestLogging } from "@/lib/logging";

export const dynamic = "force-dynamic";

function badRequest(message: string) {
  return NextResponse.json(
    { error: { code: "INVALID_QUERY", message } },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}

export function GET(request: NextRequest) {
  return withRequestLogging(request, "products_search", async () => {
  const search = request.nextUrl.searchParams;
  const parsed = z.object({
    ...catalogueQueryFields.shape,
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }).refine(
    (query) => query.min === undefined || query.max === undefined || query.min <= query.max,
    { message: "Minimum price cannot exceed maximum price." },
  ).safeParse({
    q: search.get("q") ?? undefined,
    category: search.get("category") ?? undefined,
    min: search.get("min") ?? undefined,
    max: search.get("max") ?? undefined,
    sort: search.get("sort") ?? undefined,
    cursor: search.get("cursor") ?? undefined,
    limit: search.get("limit") ?? undefined,
  });
  if (!parsed.success) return badRequest("Search filters or pagination values are invalid.");
  if (parsed.data.cursor && !decodeCatalogueCursor(parsed.data.cursor, parsed.data.sort)) {
    return badRequest("The pagination cursor is invalid.");
  }

  try {
    const { limit, ...filters } = parsed.data;
    const result = await getPublicProducts(
      {
        ...filters,
        min: filters.min === undefined ? undefined : filters.min * 100,
        max: filters.max === undefined ? undefined : filters.max * 100,
      },
      limit,
    );
    return NextResponse.json(
      {
        items: result.items.map(({ id, title, priceCents, images }) => ({
          id,
          title,
          priceCents,
          image: images[0]?.url ?? null,
        })),
        nextCursor: result.nextCursor,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(JSON.stringify({ event: "products_search_failed", error: String(error) }));
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Product search is temporarily unavailable." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
  });
}