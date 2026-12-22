import { SignJWT } from "jose";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const baseUrl = process.env.APP_URL ?? "http://localhost:3000";
const secretValue = process.env.SESSION_SECRET;
if (!secretValue || secretValue.length < 32) throw new Error("Set SESSION_SECRET to at least 32 characters.");
const secret = new TextEncoder().encode(secretValue);

async function tokenFor(userId: string) {
  return new SignJWT({ userId, role: "BUYER" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("5m")
    .sign(secret);
}

async function main() {
  const buyers = await db.user.findMany({
    where: { email: { in: ["buyer@campusmart.test", "buyer1@campusmart.test"] }, role: "BUYER" },
    select: { id: true, email: true },
  });
  if (buyers.length !== 2) throw new Error("Seed the demo database first; two demo buyers are required.");

  const product = await db.product.findFirst({
    where: { id: { startsWith: "seed-product-" }, status: "PUBLISHED", vendor: { status: "APPROVED" } },
    select: { id: true, stock: true },
  });
  if (!product) throw new Error("The seeded database has no published test product.");

  const originalStock = product.stock;
  const createdOrderIds: string[] = [];
  try {
    await db.product.update({ where: { id: product.id }, data: { stock: 1 } });
    const responses = await Promise.all(buyers.map(async (buyer) => {
      const response = await fetch(`${baseUrl}/api/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session=${await tokenFor(buyer.id)}`,
        },
        body: JSON.stringify({ productId: product.id }),
      });
      const body = await response.json() as { orderId?: string; error?: { code: string } };
      if (body.orderId) createdOrderIds.push(body.orderId);
      return { buyer: buyer.email, status: response.status, result: body.orderId ?? body.error?.code };
    }));

    const successes = responses.filter((response) => response.status === 201).length;
    const conflicts = responses.filter((response) => response.status === 409).length;
    console.info(JSON.stringify({ productId: product.id, responses }, null, 2));
    if (successes !== 1 || conflicts !== 1) {
      throw new Error(`Expected one reservation and one conflict, got ${successes} and ${conflicts}.`);
    }
    console.info("PASS: exactly one concurrent reservation succeeded.");
  } finally {
    if (createdOrderIds.length) {
      await db.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    await db.product.update({ where: { id: product.id }, data: { stock: originalStock } });
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
