-- Run against the seeded local database with psql. Record both plan output and timings.
-- The first block captures a baseline without the target indexes; the second restores them.

DROP INDEX IF EXISTS "Product_status_categoryId_priceCents_id_idx";
DROP INDEX IF EXISTS "Product_status_priceCents_id_idx";
DROP INDEX IF EXISTS "Product_vendorId_status_createdAt_id_idx";
DROP INDEX IF EXISTS "Order_buyerId_createdAt_idx";

EXPLAIN (ANALYZE, BUFFERS)
SELECT p.id, p.title, p."priceCents", v.name
FROM "Product" p
JOIN "Vendor" v ON v.id = p."vendorId"
WHERE p.status = 'PUBLISHED'
  AND v.status = 'APPROVED'
  AND p."categoryId" = (SELECT id FROM "Category" WHERE path = 'books/engineering')
  AND p."priceCents" BETWEEN 10000 AND 50000
ORDER BY p."priceCents", p.id
LIMIT 30;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, "createdAt"
FROM "Product"
WHERE "vendorId" = (SELECT id FROM "Vendor" WHERE slug = 'vendor-1')
  AND status = 'PUBLISHED'
ORDER BY "createdAt" DESC, id DESC
LIMIT 30;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status, "totalCents", "createdAt"
FROM "Order"
WHERE "buyerId" = (SELECT id FROM "User" WHERE email = 'buyer@campusmart.test')
ORDER BY "createdAt" DESC
LIMIT 50;

CREATE INDEX "Product_status_categoryId_priceCents_id_idx"
  ON "Product" (status, "categoryId", "priceCents", id);
CREATE INDEX "Product_status_priceCents_id_idx"
  ON "Product" (status, "priceCents", id);
CREATE INDEX "Product_vendorId_status_createdAt_id_idx"
  ON "Product" ("vendorId", status, "createdAt", id);
CREATE INDEX "Order_buyerId_createdAt_idx"
  ON "Order" ("buyerId", "createdAt");

ANALYZE "Product";
ANALYZE "Order";

-- Rerun the same three EXPLAIN statements above to capture the indexed plans and timings.
