import { db } from "@/lib/db";

export class ReservationError extends Error {
  constructor(readonly code: "NOT_FOUND" | "OUT_OF_STOCK") {
    super(code === "NOT_FOUND" ? "Product not found." : "This product is out of stock.");
    this.name = "ReservationError";
  }
}

export async function placeReservation(buyerId: string, productId: string) {
  return db.$transaction(async (transaction) => {
    const affected = await transaction.$executeRaw`
      UPDATE "Product" AS p SET stock = stock - 1
      FROM "Vendor" AS v
      WHERE p.id = ${productId}
        AND p."vendorId" = v.id
        AND p.stock > 0
        AND p.status = 'PUBLISHED'
        AND v.status = 'APPROVED'
    `;

    if (affected !== 1) {
      const available = await transaction.product.findFirst({
        where: { id: productId, status: "PUBLISHED", vendor: { status: "APPROVED" } },
        select: { id: true },
      });
      throw new ReservationError(available ? "OUT_OF_STOCK" : "NOT_FOUND");
    }

    const product = await transaction.product.findUniqueOrThrow({
      where: { id: productId },
      select: { priceCents: true },
    });
    return transaction.order.create({
      data: {
        buyerId,
        totalCents: product.priceCents,
        items: { create: { productId, quantity: 1, unitPriceCents: product.priceCents } },
      },
    });
  });
}
