import { describe, expect, it } from "vitest";
import {
  catalogueQuerySchema,
  decodeCatalogueCursor,
  dollarsToCents,
  encodeCatalogueCursor,
} from "./catalogue";
import { isSafeInternalPath } from "./security";

describe("price parsing", () => {
  it("parses a whole-unit price to minor units", () => {
    expect(dollarsToCents("12")).toBe(1200);
  });

  it("parses one fractional digit as tens of minor units", () => {
    expect(dollarsToCents("12.3")).toBe(1230);
  });

  it("preserves two fractional digits", () => {
    expect(dollarsToCents("12.34")).toBe(1234);
  });

  it("accepts the smallest positive cent value", () => {
    expect(dollarsToCents("0.01")).toBe(1);
  });

  it("rejects a negative amount", () => {
    expect(dollarsToCents("-12.00")).toBeNull();
  });

  it("rejects more than two fractional digits", () => {
    expect(dollarsToCents("12.345")).toBeNull();
  });

  it("rejects exponent notation and malformed values", () => {
    expect(dollarsToCents("1e3")).toBeNull();
    expect(dollarsToCents("")).toBeNull();
  });
});

describe("internal redirect paths", () => {
  it("accepts a relative path with query and fragment", () => {
    expect(isSafeInternalPath("/account/orders?status=reserved#top")).toBe(true);
  });

  it("rejects protocol-relative URLs", () => {
    expect(isSafeInternalPath("//example.com")).toBe(false);
  });

  it("rejects backslash-based host confusion", () => {
    expect(isSafeInternalPath("/\\example.com")).toBe(false);
  });

  it("rejects absolute URLs and paths without a leading slash", () => {
    expect(isSafeInternalPath("https://example.com")).toBe(false);
    expect(isSafeInternalPath("account")).toBe(false);
  });
});

describe("keyset cursor validation", () => {
  const cursor = {
    id: "product-1",
    createdAt: "2025-01-01T00:00:00.000Z",
    priceCents: 3200,
    sort: "newest" as const,
  };

  it("round-trips an opaque cursor", () => {
    expect(decodeCatalogueCursor(encodeCatalogueCursor(cursor), "newest")).toEqual(cursor);
  });

  it("rejects malformed cursor text", () => {
    expect(decodeCatalogueCursor("not-json", "newest")).toBeNull();
  });

  it("rejects a cursor created for another sort order", () => {
    expect(decodeCatalogueCursor(encodeCatalogueCursor(cursor), "price-asc")).toBeNull();
  });

  it("rejects cursors with incomplete or invalid data", () => {
    const invalid = Buffer.from(JSON.stringify({ id: "p", sort: "newest" })).toString("base64url");
    expect(decodeCatalogueCursor(invalid, "newest")).toBeNull();
  });
});

describe("catalogue filters", () => {
  it("accepts supported search filters", () => {
    expect(catalogueQuerySchema.safeParse({
      q: "calculus",
      category: "books/engineering",
      min: 100,
      max: 500,
      sort: "price-asc",
    }).success).toBe(true);
  });

  it("rejects reversed price bounds", () => {
    expect(catalogueQuerySchema.safeParse({ min: 501, max: 500 }).success).toBe(false);
  });

  it("rejects negative price filters", () => {
    expect(catalogueQuerySchema.safeParse({ min: -1 }).success).toBe(false);
  });

  it("rejects unsupported sort modes", () => {
    expect(catalogueQuerySchema.safeParse({ sort: "random" }).success).toBe(false);
  });
});
