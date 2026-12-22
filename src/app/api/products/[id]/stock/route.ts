import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { withRequestLogging } from "@/lib/logging";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store, max-age=0" };

export function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withRequestLogging(request, "stock_lookup", async () => {
  const { id } = await params;
  if (!z.string().min(1).max(64).safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "INVALID_ID", message: "A valid product ID is required." } },
      { status: 400, headers: noStore },
    );
  }

  try {
    const product = await db.product.findFirst({
      where: { id, status: "PUBLISHED", vendor: { status: "APPROVED" } },
      select: { stock: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Product not found." } },
        { status: 404, headers: noStore },
      );
    }
    return NextResponse.json({ stock: product.stock }, { headers: noStore });
  } catch (error) {
    console.error(JSON.stringify({ event: "stock_lookup_failed", productId: id, error: String(error) }));
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Stock is temporarily unavailable." } },
      { status: 500, headers: noStore },
    );
  }
  });
}