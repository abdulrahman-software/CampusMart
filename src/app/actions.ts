"use server";

import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { clearSession, requireRole, setSession } from "@/lib/session";
import { placeReservation } from "@/lib/reservations";
import { isSafeInternalPath } from "@/lib/security";
import bcrypt from "bcryptjs";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

export type FormState = { error?: string; success?: string };

const credentialsSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(72).refine((value) => Buffer.byteLength(value) <= 72),
});

async function consumeLoginAttempt(email: string) {
  const requestHeaders = await headers();
  const address = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = createHash("sha256")
    .update(`${address}:${email.toLowerCase()}`)
    .digest("hex");
  const now = new Date();
  const windowStart = new Date(now.getTime() - 15 * 60 * 1000);
  const rows = await db.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "LoginAttempt" ("key", "attempts", "windowStart", "updatedAt")
    VALUES (${key}, 1, ${now}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE WHEN "LoginAttempt"."windowStart" < ${windowStart}
        THEN 1 ELSE "LoginAttempt"."attempts" + 1 END,
      "windowStart" = CASE WHEN "LoginAttempt"."windowStart" < ${windowStart}
        THEN ${now} ELSE "LoginAttempt"."windowStart" END,
      "updatedAt" = ${now}
    RETURNING "attempts"
  `;
  return { attempts: rows[0]?.attempts ?? 1, key };
}

export async function login(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid email and a password of at least 8 characters." };

  const rateLimit = await consumeLoginAttempt(parsed.data.email);
  if (rateLimit.attempts > 5) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Email or password is incorrect." };
  }

  await db.loginAttempt.deleteMany({ where: { key: rateLimit.key } });
  await setSession({ userId: user.id, role: user.role });

  const next = formData.get("next");
  redirect(typeof next === "string" && isSafeInternalPath(next) ? next : "/account");
}

export async function register(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().email().max(254),
    password: z.string().min(8).max(72).refine((value) => Buffer.byteLength(value) <= 72),
    accountType: z.enum(["BUYER", "VENDOR"]),
    vendorName: z.string().trim().min(2).max(100).optional(),
  }).safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    accountType: formData.get("accountType") ?? "BUYER",
    vendorName: formData.get("vendorName") || undefined,
  });
  if (!parsed.success) return { error: "Check the name, email, password, and vendor details." };
  if (parsed.data.accountType === "VENDOR" && !parsed.data.vendorName) {
    return { error: "Enter your vendor or society name." };
  }

  const email = parsed.data.email.toLowerCase();
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  let user;
  try {
    if (parsed.data.accountType === "VENDOR") {
      const vendorName = parsed.data.vendorName;
      if (!vendorName) return { error: "Enter your vendor or society name." };
      user = await db.user.create({
        data: {
          name: parsed.data.name,
          email,
          passwordHash,
          role: "VENDOR",
          vendor: {
            create: {
              name: vendorName,
              slug: `${vendorName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}-${randomUUID().slice(0, 8)}`,
              status: "PENDING",
            },
          },
        },
      });
    } else {
      user = await db.user.create({
        data: {
          name: parsed.data.name,
          email,
          passwordHash,
        },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "An account with that email already exists." };
    }
    throw error;
  }
  await setSession({ userId: user.id, role: user.role });
  redirect(user.role === "VENDOR" ? "/vendor/dashboard" : "/account");
}

export async function logout() {
  await clearSession();
  redirect("/");
}

async function vendorForSession() {
  const session = await requireRole("VENDOR");
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) notFound();
  return vendor;
}

function productInput(formData: FormData) {
  const parsed = z.object({
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().min(10).max(5000),
    categoryId: z.string().min(1),
    price: z.string().regex(/^\d{1,7}(?:\.\d{1,2})?$/, "Use a price with up to 2 decimal places."),
    stock: z.coerce.number().int().min(0).max(100000),
    status: z.enum(["DRAFT", "PUBLISHED"]),
  }).safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    status: formData.get("status"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid product details.");
  const [whole, fraction = ""] = parsed.data.price.split(".");
  const priceCents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (priceCents < 1) throw new Error("Price must be at least PKR 0.01.");
  return {
    ...parsed.data,
    priceCents,
  };
}

async function saveProductImages(formData: FormData, productId: string, existingCount = 0) {
  const images = formData.getAll("images").filter(
    (value): value is File => value instanceof File && value.size > 0,
  );
  if (existingCount + images.length > 5) throw new Error("A product can have at most 5 images.");

  const uploadDirectory = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDirectory, { recursive: true });

  const records = [];
  for (const image of images) {
    if (image.size > 5 * 1024 * 1024) throw new Error("Each image must be 5 MB or smaller.");
    const bytes = Buffer.from(await image.arrayBuffer());
    const signature = bytes.subarray(0, 12);
    const valid =
      (image.type === "image/jpeg" && signature[0] === 0xff && signature[1] === 0xd8) ||
      (image.type === "image/png" && signature.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
      (image.type === "image/webp" && signature.subarray(0, 4).toString() === "RIFF" &&
        signature.subarray(8, 12).toString() === "WEBP");
    if (!valid) throw new Error("Upload a valid JPEG, PNG, or WebP image.");

    const extension = image.type === "image/jpeg" ? "jpg" : image.type.split("/")[1];
    const filename = `${randomUUID()}.${extension}`;
    await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });
    records.push({ productId, url: `/uploads/${filename}` });
  }

  if (records.length) {
    await db.productImage.createMany({
      data: records.map((record, position) => ({ ...record, position: existingCount + position })),
    });
  }
}

export async function createProduct(formData: FormData) {
  const vendor = await vendorForSession();
  const input = productInput(formData);
  const product = await db.product.create({
    data: {
      vendorId: vendor.id,
      categoryId: input.categoryId,
      title: input.title,
      description: input.description,
      priceCents: input.priceCents,
      stock: input.stock,
      status: vendor.status === "APPROVED" ? input.status : "DRAFT",
    },
  });
  await saveProductImages(formData, product.id);
  updateTag("products");
  revalidatePath("/products");
  redirect(`/vendor/products/${product.id}/edit`);
}

export async function updateProduct(productId: string, formData: FormData) {
  const vendor = await vendorForSession();
  const input = productInput(formData);
  const product = await db.product.findFirst({
    where: { id: productId, vendorId: vendor.id },
    include: { _count: { select: { images: true } } },
  });
  if (!product) notFound();

  await db.product.update({
    where: { id: product.id },
    data: {
      categoryId: input.categoryId,
      title: input.title,
      description: input.description,
      priceCents: input.priceCents,
      stock: input.stock,
      status: vendor.status === "APPROVED" ? input.status : "DRAFT",
    },
  });
  await saveProductImages(formData, product.id, product._count.images);
  updateTag("products");
  updateTag(`product:${product.id}`);
  revalidatePath(`/products/${product.id}`);
  redirect("/vendor/products");
}

export async function deleteProduct(formData: FormData) {
  const vendor = await vendorForSession();
  const productId = z.string().min(1).parse(formData.get("productId"));
  const product = await db.product.findFirst({
    where: { id: productId, vendorId: vendor.id },
    select: { id: true },
  });
  if (!product) notFound();
  const hasOrderHistory = await db.orderItem.count({ where: { productId: product.id } });
  if (hasOrderHistory) {
    await db.product.update({
      where: { id: product.id },
      data: { status: "DRAFT", stock: 0 },
    });
  } else {
    await db.product.delete({ where: { id: product.id } });
  }
  updateTag("products");
  updateTag(`product:${product.id}`);
  revalidatePath("/products");
  redirect("/vendor/products");
}

export async function reserve(formData: FormData) {
  const productId = z.string().min(1).parse(formData.get("productId"));
  const session = await requireRole("BUYER", `/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  const order = await placeReservation(session.userId, productId);
  updateTag(`product:${productId}`);
  revalidatePath(`/products/${productId}`);
  redirect(`/account/orders/${order.id}`);
}

export async function toggleWishlist(formData: FormData) {
  const productId = z.string().min(1).parse(formData.get("productId"));
  const session = await requireRole("BUYER", `/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  const product = await db.product.findFirst({
    where: { id: productId, status: "PUBLISHED", vendor: { status: "APPROVED" } },
    select: { id: true },
  });
  if (!product) notFound();
  const where = { userId_productId: { userId: session.userId, productId } };
  const existing = await db.wishlistItem.findUnique({ where });
  if (existing) {
    await db.wishlistItem.delete({ where });
  } else {
    await db.wishlistItem.create({ data: { userId: session.userId, productId } });
  }
  revalidatePath("/account/wishlist");
  revalidatePath(`/products/${productId}`);
}

export async function postReview(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    productId: z.string().min(1),
    rating: z.coerce.number().int().min(1).max(5),
    body: z.string().trim().min(5).max(2000),
  }).safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { error: "Enter a rating and a review of at least 5 characters." };
  const input = parsed.data;
  const session = await requireRole("BUYER", `/login?next=${encodeURIComponent(`/products/${input.productId}`)}`);
  const completedPurchase = await db.orderItem.findFirst({
    where: {
      productId: input.productId,
      order: { buyerId: session.userId, status: "COMPLETED" },
    },
    select: { id: true },
  });
  if (!completedPurchase) return { error: "You can review a product after completing an order for it." };
  if (await db.review.findUnique({
    where: { productId_userId: { productId: input.productId, userId: session.userId } },
    select: { id: true },
  })) return { error: "You have already reviewed this product." };
  await db.review.create({
    data: { ...input, userId: session.userId },
  });
  updateTag(`product:${input.productId}`);
  revalidatePath(`/products/${input.productId}`);
  return { success: "Your review has been posted." };
}

export async function updateOrderStatus(formData: FormData) {
  const vendor = await vendorForSession();
  const input = z.object({
    orderId: z.string().min(1),
    status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
  }).parse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });
  const order = await db.order.findFirst({
    where: { id: input.orderId, items: { some: { product: { vendorId: vendor.id } } } },
    include: { items: { select: { productId: true, quantity: true } } },
  });
  if (!order) notFound();
  const allowed =
    (order.status === "RESERVED" && ["CONFIRMED", "CANCELLED"].includes(input.status)) ||
    (order.status === "CONFIRMED" && ["COMPLETED", "CANCELLED"].includes(input.status));
  if (!allowed) throw new Error("This order cannot be moved to that status.");
  await db.$transaction(async (transaction) => {
    const changed = await transaction.order.updateMany({
      where: { id: order.id, status: order.status },
      data: { status: input.status },
    });
    if (changed.count !== 1) throw new Error("This order was updated by another request. Refresh and try again.");
    if (input.status === "CANCELLED") {
      for (const item of order.items) {
        await transaction.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  });
  revalidatePath("/vendor/orders");
}

export async function moderateVendor(formData: FormData) {
  await requireRole("ADMIN");
  const input = z.object({
    vendorId: z.string().min(1),
    status: z.enum(["APPROVED", "SUSPENDED", "PENDING"]),
  }).parse({
    vendorId: formData.get("vendorId"),
    status: formData.get("status"),
  });
  await db.$transaction(async (transaction) => {
    await transaction.vendor.update({ where: { id: input.vendorId }, data: { status: input.status } });
    if (input.status === "SUSPENDED") {
      await transaction.product.updateMany({
        where: { vendorId: input.vendorId, status: "PUBLISHED" },
        data: { status: "DRAFT" },
      });
    }
  });
  updateTag("products");
  revalidatePath("/vendors");
  revalidatePath("/admin/vendors");
}

export async function removeReview(formData: FormData) {
  await requireRole("ADMIN");
  const reviewId = z.string().min(1).parse(formData.get("reviewId"));
  await db.review.delete({ where: { id: reviewId } });
  updateTag("products");
  revalidatePath("/admin/reports");
}

export async function removeListing(formData: FormData) {
  await requireRole("ADMIN");
  const productId = z.string().min(1).parse(formData.get("productId"));
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) notFound();
  await db.product.update({
    where: { id: product.id },
    data: { status: "DRAFT", stock: 0 },
  });
  updateTag("products");
  updateTag(`product:${product.id}`);
  revalidatePath("/products");
  revalidatePath("/admin/reports");
}