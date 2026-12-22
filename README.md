# CampusMart

A multi-vendor campus marketplace built with Next.js App Router, TypeScript, PostgreSQL, and Prisma.

## Local setup

Requirements: Node.js 22.x (20.9+ minimum for Next.js 16), npm, and either Docker Desktop or PostgreSQL 16.

1. Copy the environment template and set local-only secrets:

   ```bash
   cp .env.example .env.local
   openssl rand -base64 32
   ```

   Put the generated value in `SESSION_SECRET` and a separate random value in `REVALIDATE_SECRET`. Keep `.env.local` private; it is ignored by Git.

2. Start PostgreSQL. With Docker:

   ```bash
   docker compose up -d
   ```

   Or use the precompiled Postgres.app installed next to this project in `../postgres`:

   ```bash
   ../postgres/Postgres.app/Contents/Versions/16/bin/pg_ctl \
     -D ../postgres/data -l ../postgres/postgres.log start
   ```

   Stop that local server with the same `pg_ctl` path and `-D ../postgres/data stop`.

   The local database is `campusmart`, with user/password `postgres`/`postgres` on port 5432. For an existing local PostgreSQL install, create that database/user or update `DATABASE_URL` and `DIRECT_URL`.

3. Install packages and prepare the database:

   ```bash
   npm install
   npm run db:deploy
   npm run db:seed
   ```

   The seed creates 500 users, 50 vendors, 2,000 products, and 5,000 orders. The catalogue uses 30 curated product listings, expanded to the required volume, with 30 sample reviews and eight wishlist items for the demo buyer. On first run, it downloads ten optimized product photos from Unsplash into `public/demo-products`; later runs reuse those local files. It is intended for a local development database. Demo accounts use `CampusMart123!`: `buyer@campusmart.test`, `admin@campusmart.test`, and `vendor1@campusmart.test` through `vendor50@campusmart.test`.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000). Check the database-backed health endpoint at [http://localhost:3000/api/health](http://localhost:3000/api/health).

Prisma commands load `.env.local` through `scripts/with-env.mjs`. `DATABASE_URL` is the runtime connection string; use a pooled URL for serverless production. `DIRECT_URL` is the direct database connection used by Prisma migrations. For local Docker these can be the same.

## Checks and tests

```bash
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run test:concurrency
```

The Playwright flow and concurrency script require a migrated, seeded database and a running app. Install a local Playwright browser once with `npx playwright install chromium`. The concurrency script calls the reservation API twice concurrently, verifies exactly one success and one conflict, then restores the seeded test product.

## Performance evidence

`prisma/performance/queries.sql` contains three `EXPLAIN (ANALYZE, BUFFERS)` queries and the corresponding index setup for before/after comparison. Run it only on a disposable seeded database; it temporarily drops and recreates the listed indexes.

With the app running:

```bash
npm run analyze
npm run lighthouse:home
npm run lighthouse:catalogue
npm run lighthouse:product
```

Lighthouse uses the default mobile profile. Save the reports and analyzer output with the technical report; do not describe target scores as achieved until measured.

## Rendering and route organization

- `(store)` contains the public storefront, catalogue, categories, vendors, and prebuilt help centre. Its `template.tsx` provides a route-enter animation; unlike a layout, a template remounts on navigation.
- `(auth)` keeps login and registration in a minimal centered layout.
- `(buyer)`, `(vendor)`, and `(admin)` provide isolated protected layouts. Middleware in `proxy.ts` redirects unauthenticated requests; server components, actions, and the reservation API re-check the session, role, and relevant ownership.
- Public products and vendors revalidate every 60 seconds. Product mutations use immediate tag/path invalidation. Buyer, vendor, and admin pages are dynamic and user-specific.
- Product pages stream reviews behind Suspense and poll stock using a small client component. The product page shell and the rest of the product data remain server-rendered.

## Deployment

No public deployment is configured in this repository yet. A production deployment still needs an external host, production PostgreSQL, persistent image storage, production secrets, and a public URL. Use pooled `DATABASE_URL`, direct `DIRECT_URL`, `SESSION_SECRET`, `REVALIDATE_SECRET`, and `NEXT_PUBLIC_APP_URL`; never commit secret values. Complete the production cache-invalidation check, Lighthouse/bundle evidence, technical report, and demo recording before submission.
