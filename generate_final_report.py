#!/usr/bin/env python3
"""Generate the CampusMart semester-project technical report as a PDF."""

from __future__ import annotations

import argparse
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Flowable,
    Frame,
    HRFlowable,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Preformatted,
    Spacer,
    Table,
    TableOfContents,
)


ROOT = Path(__file__).resolve().parent
DEFAULT_OUTPUT = ROOT / "reports" / "CampusMart_Final_Report.pdf"
REPOSITORY_URL = "https://github.com/abdulrahman-software/CampusMart"
INK = colors.HexColor("#142338")
BLUE = colors.HexColor("#1769AA")
PALE_BLUE = colors.HexColor("#EAF3FA")
PALE_GREY = colors.HexColor("#F3F5F7")
MID_GREY = colors.HexColor("#687789")
LINE = colors.HexColor("#CAD3DC")
GREEN = colors.HexColor("#23745D")
AMBER = colors.HexColor("#A76012")


def build_styles():
    base = getSampleStyleSheet()
    styles = {
        "CoverTitle": ParagraphStyle(
            "CoverTitle",
            parent=base["Title"],
            fontName="Helvetica-Bold",
            fontSize=30,
            leading=35,
            textColor=INK,
            alignment=TA_LEFT,
            spaceAfter=8 * mm,
        ),
        "CoverSubtitle": ParagraphStyle(
            "CoverSubtitle",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=15,
            leading=21,
            textColor=BLUE,
            spaceAfter=10 * mm,
        ),
        "H1": ParagraphStyle(
            "H1",
            parent=base["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=19,
            leading=23,
            textColor=INK,
            spaceBefore=1 * mm,
            spaceAfter=4 * mm,
            keepWithNext=True,
        ),
        "H2": ParagraphStyle(
            "H2",
            parent=base["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=12,
            leading=15,
            textColor=BLUE,
            spaceBefore=3 * mm,
            spaceAfter=2 * mm,
            keepWithNext=True,
        ),
        "Body": ParagraphStyle(
            "Body",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=9.3,
            leading=13.1,
            textColor=INK,
            spaceAfter=2.7 * mm,
            alignment=TA_LEFT,
        ),
        "Small": ParagraphStyle(
            "Small",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=8,
            leading=10.4,
            textColor=INK,
            spaceAfter=1.5 * mm,
        ),
        "Caption": ParagraphStyle(
            "Caption",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=8,
            leading=10,
            textColor=MID_GREY,
            alignment=TA_CENTER,
            spaceBefore=1.5 * mm,
            spaceAfter=3 * mm,
        ),
        "TableHead": ParagraphStyle(
            "TableHead",
            parent=base["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=8,
            leading=10,
            textColor=colors.white,
        ),
        "TableCell": ParagraphStyle(
            "TableCell",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=7.6,
            leading=9.5,
            textColor=INK,
        ),
        "TableCellSmall": ParagraphStyle(
            "TableCellSmall",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=7,
            leading=8.5,
            textColor=INK,
        ),
        "Code": ParagraphStyle(
            "Code",
            parent=base["Code"],
            fontName="Courier",
            fontSize=7.1,
            leading=9.2,
            leftIndent=2 * mm,
            rightIndent=2 * mm,
            textColor=INK,
            backColor=PALE_GREY,
            borderColor=LINE,
            borderWidth=0.5,
            borderPadding=5,
            spaceBefore=1 * mm,
            spaceAfter=2 * mm,
        ),
        "TOCTitle": ParagraphStyle(
            "TOCTitle",
            parent=base["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=23,
            leading=28,
            textColor=INK,
            spaceAfter=8 * mm,
        ),
        "Callout": ParagraphStyle(
            "Callout",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=9,
            leading=12.5,
            textColor=INK,
            backColor=PALE_BLUE,
            borderColor=BLUE,
            borderWidth=0.6,
            borderPadding=7,
            spaceBefore=2 * mm,
            spaceAfter=3 * mm,
        ),
    }
    return styles


class BlankFigure(Flowable):
    def __init__(self, caption: str, height: float = 42 * mm, width: float = 0):
        super().__init__()
        self.caption = caption
        self.height = height
        self.requested_width = width

    def wrap(self, available_width, available_height):
        self.width = self.requested_width or available_width
        return self.width, self.height + 5 * mm

    def draw(self):
        self.canv.saveState()
        self.canv.setStrokeColor(LINE)
        self.canv.setLineWidth(0.8)
        self.canv.rect(0, 5 * mm, self.width, self.height, stroke=1, fill=0)
        self.canv.restoreState()


class CampusMartReport(BaseDocTemplate):
    def __init__(self, filename: Path):
        page_width, page_height = A4
        super().__init__(
            str(filename),
            pagesize=A4,
            rightMargin=19 * mm,
            leftMargin=19 * mm,
            topMargin=20 * mm,
            bottomMargin=18 * mm,
            title="CampusMart Technical Project Report",
            author="Abdul Rahman and Musawar Mehdi",
            subject="Advanced Web Technologies Semester Project",
        )
        frame = Frame(
            self.leftMargin,
            self.bottomMargin,
            page_width - self.leftMargin - self.rightMargin,
            page_height - self.topMargin - self.bottomMargin,
            id="normal",
            leftPadding=0,
            rightPadding=0,
            topPadding=0,
            bottomPadding=0,
        )
        self.addPageTemplates([PageTemplate(id="report", frames=[frame], onPage=self.draw_chrome)])
        self._outline_level = 0

    def draw_chrome(self, canvas, document):
        if document.page == 1:
            return
        canvas.saveState()
        page_width, page_height = A4
        canvas.setStrokeColor(LINE)
        canvas.setLineWidth(0.5)
        canvas.line(self.leftMargin, page_height - 13 * mm, page_width - self.rightMargin, page_height - 13 * mm)
        canvas.setFont("Helvetica-Bold", 7.5)
        canvas.setFillColor(INK)
        canvas.drawString(self.leftMargin, page_height - 10.5 * mm, "CAMPUSMART  /  TECHNICAL PROJECT REPORT")
        canvas.setFont("Helvetica", 7.5)
        canvas.setFillColor(MID_GREY)
        canvas.drawString(self.leftMargin, 10 * mm, "COMSATS University Islamabad  |  AWT (CSC337)  |  BAI-6")
        canvas.drawRightString(page_width - self.rightMargin, 10 * mm, f"{document.page}")
        canvas.restoreState()

    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        style_name = flowable.style.name
        if style_name not in {"H1", "H2"}:
            return
        level = 0 if style_name == "H1" else 1
        text = flowable.getPlainText()
        key = f"campusmart-{self.page}-{self._outline_level}"
        self._outline_level += 1
        self.canv.bookmarkPage(key)
        self.canv.addOutlineEntry(text, key, level=level, closed=False)
        self.notify("TOCEntry", (level, text, self.page, key))


def p(text: str, style, *, raw: bool = False):
    return Paragraph(text if raw else escape(text), style)


def heading(text: str, styles, level: int = 1):
    return Paragraph(escape(text), styles["H1" if level == 1 else "H2"])


def make_table(rows, widths, styles, *, header=True, small=False):
    cell_style = styles["TableCellSmall" if small else "TableCell"]
    formatted = []
    for row_index, row in enumerate(rows):
        formatted.append([
            Paragraph(
                str(cell) if (header and row_index == 0) else escape(str(cell)),
                styles["TableHead"] if header and row_index == 0 else cell_style,
            )
            for cell in row
        ])
    table = Table(formatted, colWidths=widths, repeatRows=1 if header else 0, hAlign="LEFT")
    commands = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]
    if header:
        commands.append(("BACKGROUND", (0, 0), (-1, 0), INK))
        if len(formatted) > 1:
            commands.append(("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE_GREY]))
    table.setStyle(commands)
    return table


def bullet(text: str, styles, *, lead: str | None = None):
    prefix = f"<b>{escape(lead)}</b> " if lead else ""
    return Paragraph(f"&bull;&nbsp;&nbsp;{prefix}{escape(text)}", styles["Body"])


def code(text: str, styles):
    return Preformatted(text.strip("\n"), styles["Code"])


def figure(caption: str, *, height=43 * mm):
    return KeepTogether([BlankFigure(caption, height=height), Paragraph(escape(caption), build_styles()["Caption"])])


def add_cover(story, styles):
    story.extend([
        Spacer(1, 28 * mm),
        Paragraph("CAMPUSMART", styles["CoverTitle"]),
        Paragraph("Multi-Vendor Campus Marketplace", styles["CoverSubtitle"]),
        HRFlowable(width="100%", thickness=2, color=BLUE, spaceAfter=9 * mm),
        Paragraph("Technical Project Report", styles["H1"]),
        Spacer(1, 4 * mm),
        Paragraph(
            "Advanced Web Technologies (CSC337)<br/>"
            "COMSATS University Islamabad<br/>"
            "Department of Computer Science",
            styles["Body"],
        ),
        Spacer(1, 10 * mm),
        make_table(
            [
                ["Team member", "Registration number", "Section"],
                ["Abdul Rahman", "SP24-BCS-003", "BAI-6"],
                ["Musawar Mehdi", "SP24-BAI-040", "BAI-6"],
            ],
            [64 * mm, 62 * mm, 35 * mm],
            styles,
        ),
        Spacer(1, 12 * mm),
        Paragraph(
            f"<b>Public source repository:</b><br/><link href=\"{REPOSITORY_URL}\" color=\"#1769AA\">"
            f"{REPOSITORY_URL}</link>",
            styles["Body"],
        ),
        Spacer(1, 4 * mm),
        Paragraph("Prepared 22 December 2026", styles["Small"]),
        Spacer(1, 30 * mm),
        Paragraph(
            "This report describes the implemented application, its architecture, verification results, "
            "and outstanding delivery evidence. It distinguishes tested behavior from work that has not "
            "yet been measured or deployed.",
            styles["Callout"],
        ),
        PageBreak(),
    ])


def add_contents(story, styles):
    toc = TableOfContents()
    toc.levelStyles = [
        ParagraphStyle(
            "TOCLevel0",
            fontName="Helvetica-Bold",
            fontSize=9.5,
            leading=14,
            leftIndent=0,
            firstLineIndent=0,
            textColor=INK,
            spaceBefore=2,
        ),
        ParagraphStyle(
            "TOCLevel1",
            fontName="Helvetica",
            fontSize=8.3,
            leading=11,
            leftIndent=12,
            firstLineIndent=0,
            textColor=MID_GREY,
        ),
    ]
    story.extend([
        Paragraph("Contents", styles["TOCTitle"]),
        toc,
        Spacer(1, 5 * mm),
        Paragraph("The section page numbers are generated automatically with the report.", styles["Small"]),
        PageBreak(),
    ])


def add_sections(story, styles):
    usable_width = A4[0] - 38 * mm

    story.extend([
        heading("1. Executive Summary and Project Objectives", styles),
        p(
            "CampusMart is a full-stack marketplace for student-run shops, societies, and individual "
            "campus vendors. Visitors can discover listings and vendor stores; buyers can create accounts, "
            "save products, reserve stock, view orders, and review completed purchases; vendors manage "
            "their own catalogue and incoming orders; administrators moderate sellers and inspect platform "
            "activity. The central engineering goal is to use different rendering and caching strategies "
            "for public, searchable pages and private, user-specific pages.",
            styles["Body"],
        ),
        p(
            "The application is implemented with the Next.js App Router, TypeScript, React Server "
            "Components, small Client Components, PostgreSQL, and Prisma. It includes grouped route "
            "layouts, a searchable cursor-paginated catalogue, server actions, API route handlers, role "
            "checks, image handling, metadata, structured product data, cache revalidation, and automated "
            "unit/concurrency checks.",
            styles["Body"],
        ),
        heading("Team and academic context", styles, 2),
        make_table(
            [
                ["Student", "Registration number", "Section"],
                ["Abdul Rahman", "SP24-BCS-003", "BAI-6"],
                ["Musawar Mehdi", "SP24-BAI-040", "BAI-6"],
            ],
            [64 * mm, 62 * mm, 35 * mm],
            styles,
        ),
        heading("Project objectives", styles, 2),
        bullet("Demonstrate App Router routing, nested layouts, route groups, catch-all segments, and special files.", styles),
        bullet("Match rendering strategy to freshness, personalization, and search-engine visibility needs.", styles),
        bullet("Build complete buyer, vendor, and administrator workflows on a relational database.", styles),
        bullet("Protect accounts and inventory through server-side validation, authorization, and atomic reservations.", styles),
        bullet("Measure performance and produce the report, deployment, and demonstration evidence required for delivery.", styles),
        Paragraph(
            "Scope note: the source repository is public. A GitHub repository URL is a source-code link, "
            "not a deployed production application URL.",
            styles["Callout"],
        ),
        PageBreak(),

        heading("2. Requirement Coverage and Delivery Status", styles),
        p(
            "The implementation covers the main application requirements, but the project should not be "
            "described as having every deliverable complete. The status below separates implemented "
            "features from missing measurement or production evidence.",
            styles["Body"],
        ),
        make_table(
            [
                ["Area", "Status", "Implementation and evidence"],
                ["M1: setup and routes", "Implemented", "App Router, TypeScript, route groups, nested protected areas, catch-all routes, redirects and rewrite are present."],
                ["M1: layouts and special files", "Implemented", "Shared storefront and role layouts, route template, loading/error/not-found files, and global error handling are present."],
                ["M1: navigation and search", "Implemented", "Active navigation uses a small client component; suggestions are debounced and search submission updates the URL."],
                ["M2: database and seed", "Implemented", "Prisma/PostgreSQL migration and seed create 50 vendors, 2,000 products, 500 users, and 5,000 orders."],
                ["M2: rendering and caching", "Implemented", "Public pages use timed revalidation; user-specific pages are dynamic; product reviews stream behind Suspense."],
                ["M2: metadata", "Partial", "Product metadata includes its product image. Vendor and category metadata still need Open Graph images."],
                ["M3: user workflows and security", "Implemented", "Hashed credentials, HTTP-only sessions, role/ownership checks, validation, rate limiting, uploads, reviews, and wishlist."],
                ["M3: concurrent reservations", "Verified", "The concurrency script observed one HTTP 201 and one HTTP 409 for the final unit."],
                ["M3: end-to-end flow", "Browser verified", "Registration, product browsing, reservation, and order detail were exercised in the integrated browser; standalone Playwright needs Chromium."],
                ["M4: query optimization", "Partial", "Indexes and EXPLAIN scripts exist; before/after plans, timings, N+1 counts, and deep-page comparison are not captured."],
                ["M4: Lighthouse and bundles", "Not measured", "Commands exist, but no verified scores or before/after bundle measurements are reported."],
                ["M4: production deployment", "Not deployed", "No live app URL, production database, or production ISR verification is configured."],
                ["Report and video", "Report generated", "This report is the written deliverable. A 5-8 minute demonstration recording remains to be made."],
            ],
            [39 * mm, 29 * mm, usable_width - 68 * mm],
            styles,
            small=True,
        ),
        Spacer(1, 3 * mm),
        p(
            "The implemented scope is substantial and locally runnable. The remaining items are mostly "
            "evidence and production-delivery requirements, plus the explicitly noted metadata image gap.",
            styles["Body"],
        ),
        PageBreak(),

        heading("3. System Architecture", styles),
        p(
            "The browser requests public pages and protected dashboards from the Next.js App Router. "
            "Server Components read application data through Prisma. Server Actions handle form-driven "
            "mutations, while Route Handlers expose health, product search, stock, reservation, and "
            "revalidation endpoints. PostgreSQL stores marketplace records; local public storage serves "
            "seeded demonstration photos and validated vendor uploads.",
            styles["Body"],
        ),
        figure(
            "Figure 1. CampusMart request, application, cache, database, and image-storage architecture.",
            height=47 * mm,
        ),
        heading("Component responsibilities", styles, 2),
        make_table(
            [
                ["Layer", "Responsibilities"],
                ["Browser", "Navigation, accessible forms, catalogue filters, live stock polling, and interactive controls."],
                ["Next.js server", "Server-rendered pages, metadata, authorization, validation, Server Actions, and API responses."],
                ["Cache and rendering", "Timed public revalidation, tagged product data, on-demand invalidation, static help pages, and streamed reviews."],
                ["Prisma and PostgreSQL", "Relational data, foreign keys, query indexes, login-attempt tracking, orders, stock, reviews, and wishlists."],
                ["Local image storage", "Seeded photos under public/demo-products and validated vendor files under public/uploads."],
            ],
            [40 * mm, usable_width - 40 * mm],
            styles,
        ),
        p(
            "The cache is used only for public catalogue/product data. Account, vendor, and admin areas "
            "are marked dynamic so personal data is not shared between users. The database is local in "
            "the verified development setup; a production system still needs hosted PostgreSQL and "
            "persistent object storage.",
            styles["Body"],
        ),
        PageBreak(),

        heading("4. Application Structure and Route Design", styles),
        p(
            "Route groups separate layouts without adding URL segments. The storefront group owns public "
            "navigation; the auth group provides a focused sign-in experience; buyer, vendor, and admin "
            "groups each provide their own protected shell and navigation. Private _components folders "
            "keep storefront interaction components close to their routes.",
            styles["Body"],
        ),
        code(
            """src/app/
  (store)/       public home, products, categories, vendors, help
  (auth)/        login and registration
  (buyer)/       /account, orders, wishlist
  (vendor)/      /vendor dashboard, products, orders
  (admin)/       /admin, vendor moderation, reports
  api/           health, products, stock, reservations, revalidation
  actions.ts     validated server-side mutations
  layout.tsx     root document, font, and metadata defaults
src/lib/         database, sessions, catalogue, security, reservations
prisma/          schema, migration, seed, performance queries""",
            styles,
        ),
        make_table(
            [
                ["Route", "Purpose and implementation"],
                ["/", "Featured marketplace landing page with timed revalidation."],
                ["/products and /products/[id]", "Search/filter/sort/cursor catalogue and product details with metadata and live stock."],
                ["/categories/[...path]", "Hierarchical category browsing; top-level category paths are prebuilt."],
                ["/vendors and /vendors/[slug]", "Approved vendor directory and storefront."],
                ["/help/[[...slug]]", "Optional catch-all help centre with statically generated articles."],
                ["/login, /register", "Buyer/vendor authentication and account creation."],
                ["/account/*, /vendor/*, /admin/*", "Role-specific protected dashboards and workflows."],
                ["/api/*", "JSON health, search, stock, reservation, and cache revalidation endpoints."],
            ],
            [51 * mm, usable_width - 51 * mm],
            styles,
            small=True,
        ),
        p(
            "The route template remounts on storefront navigation, enabling the route-enter transition; "
            "a persistent layout would not remount at each navigation. The Next.js proxy redirects "
            "requests without a session cookie, and each server-side data operation performs its own "
            "role, session, or ownership check.",
            styles["Body"],
        ),
        PageBreak(),

        heading("5. Rendering, Caching, and Search Visibility", styles),
        make_table(
            [
                ["Page family", "Strategy", "Reason"],
                ["/ and /vendors/[slug]", "ISR, 60 seconds", "Public content benefits from caching while vendor/product changes become visible within a short window."],
                ["/products and /products/[id]", "ISR and tagged data", "Public listings are searchable and cacheable; edits trigger tag/path invalidation."],
                ["/categories/[...path]", "ISR", "Top-level paths are generated during build; deeper valid categories can render on first request."],
                ["/help/[[...slug]]", "Static generation", "The compact help corpus is fixed and is prebuilt with generateStaticParams."],
                ["/account/*, /vendor/*, /admin/*", "Dynamic server rendering", "Personalized or role-restricted information must be fresh and not shared through a public cache."],
                ["Stock badge", "Client polling", "A small client component refreshes inventory without reloading the product page."],
                ["Product reviews", "Streamed server rendering", "Suspense allows the product shell to render while review data resolves."],
            ],
            [43 * mm, 43 * mm, usable_width - 86 * mm],
            styles,
            small=True,
        ),
        heading("Cache invalidation and metadata", styles, 2),
        p(
            "The catalogue uses a tagged cached query with a 60-second revalidation interval. Product "
            "create/edit operations call the current Next.js immediate invalidation API and refresh "
            "affected paths; the secured revalidation endpoint accepts a secret header and can invalidate "
            "a tag or path. Product pages provide titles, descriptions, Open Graph product images, and "
            "Product JSON-LD. Sitemap and robots route files support discovery.",
            styles["Body"],
        ),
        code(
            """// Product mutations invalidate the public listing and detail cache.
updateTag("products");
updateTag(`product:${product.id}`);
revalidatePath(`/products/${product.id}`);""",
            styles,
        ),
        figure(
            "Figure 2. Public product detail showing product metadata content, seller attribution, stock, and review section.",
            height=38 * mm,
        ),
        p(
            "Remaining SEO gap: vendor and category generateMetadata functions provide titles and "
            "descriptions but do not yet set Open Graph images.",
            styles["Callout"],
        ),
        PageBreak(),

        heading("6. Data Model, Integrity, and Seed Dataset", styles),
        p(
            "Prisma models users, vendors, categories, products, product images, orders, order items, "
            "reviews, wishlists, and login attempts. Relations use foreign keys; review and wishlist "
            "uniqueness rules prevent duplicate user/product entries. Prices are integer cents, avoiding "
            "floating-point currency arithmetic. Product and order status fields use database enums.",
            styles["Body"],
        ),
        figure("Figure 3. Entity-relationship diagram for the CampusMart PostgreSQL schema.", height=42 * mm),
        make_table(
            [
                ["Model", "Key relationships and constraints"],
                ["User", "Unique email; role; owns an optional vendor; buyer orders, reviews, and wishlist."],
                ["Vendor", "Unique owner and slug; approved/pending/suspended status; owns products."],
                ["Category", "Self-referencing parent/children tree; unique hierarchical path."],
                ["Product", "Vendor/category foreign keys; price in cents; status and stock; related images, reviews, and order items."],
                ["Order / OrderItem", "Buyer-owned order; item snapshots quantity and unit price at reservation time."],
                ["Review / WishlistItem", "One review per product/user; wishlist primary key is user/product."],
                ["LoginAttempt", "Hashed request-address/email key and rolling attempt window for login throttling."],
            ],
            [38 * mm, usable_width - 38 * mm],
            styles,
            small=True,
        ),
        heading("Seed data and index intent", styles, 2),
        p(
            "The repeatable Prisma seed supplies the required scale: 50 approved vendors, 2,000 published "
            "products, 500 users, and 5,000 orders. Thirty curated product templates are expanded into "
            "the required listing volume. Ten optimized images are downloaded once into the local public "
            "folder and reused. The seeded buyer also receives sample reviews and wishlist items.",
            styles["Body"],
        ),
        p(
            "Indexes support common filters and orderings: public product status/category/price and "
            "created-date cursors, vendor product lists, buyer order history, review chronology, and "
            "foreign-key lookups. The repository includes reproducible EXPLAIN ANALYZE queries, but "
            "before/after measured plans and timings have not been captured; index benefit is not claimed "
            "as measured.",
            styles["Body"],
        ),
        PageBreak(),

        heading("7. Main User Workflows", styles),
        heading("Registration, login, and protected pages", styles, 2),
        p(
            "Buyers and vendors register through validated Server Actions. Passwords are hashed with "
            "bcrypt; the application sets an HTTP-only session cookie. Login attempts are counted in "
            "PostgreSQL using a hashed address/email key and limited within a rolling time window. "
            "After login, a validated internal next path returns the user to the requested page. "
            "Vendor and admin pages enforce roles server-side in addition to the request proxy.",
            styles["Body"],
        ),
        figure("Figure 4. CampusMart registration or sign-in screen in the running application.", height=35 * mm),
        heading("Marketplace and order reservation", styles, 2),
        p(
            "The catalogue accepts search, category, price, sort, and cursor inputs. Suggestions are "
            "requested through the product search API after a short debounce. Selecting a product opens "
            "a server-rendered detail page with its seller, category, stock badge, reservation action, "
            "and streamed reviews. A successful reservation creates a buyer-owned order and order item.",
            styles["Body"],
        ),
        code(
            """const affected = await transaction.$executeRaw`
  UPDATE "Product" AS p SET stock = stock - 1
  FROM "Vendor" AS v
  WHERE p.id = ${productId}
    AND p."vendorId" = v.id
    AND p.stock > 0
    AND p.status = 'PUBLISHED'
    AND v.status = 'APPROVED'
`;
if (affected !== 1) throw new ReservationError("OUT_OF_STOCK");""",
            styles,
        ),
        p(
            "The conditional update and order creation share a database transaction. Concurrent requests "
            "cannot both decrement a final unit: the checked test returned one successful 201 response "
            "and one 409 OUT_OF_STOCK response.",
            styles["Body"],
        ),
        figure("Figure 5. Buyer order detail showing the reserved product, quantity, status, and total.", height=35 * mm),
        PageBreak(),

        heading("8. API, Validation, and Security", styles),
        make_table(
            [
                ["Endpoint", "Purpose and behavior"],
                ["GET /api/products", "Validated search suggestions and cursor-paginated product JSON."],
                ["GET /api/products/[id]/stock", "Current public stock with no-store response headers."],
                ["POST /api/reservations", "Authenticated atomic reservation; conflict returns HTTP 409."],
                ["POST /api/revalidate", "Secret-header-protected cache invalidation by tag/path."],
                ["GET /api/health", "Database ping; returns HTTP 200 when connected and 503 when unavailable."],
            ],
            [55 * mm, usable_width - 55 * mm],
            styles,
            small=True,
        ),
        heading("Security controls", styles, 2),
        bullet("Zod validates authentication, product, search, upload, and API inputs on the server.", styles),
        bullet("bcrypt password hashing, HTTP-only session cookies, safe internal return paths, and login throttling.", styles),
        bullet("Server-side role and ownership checks protect buyer orders, vendor listings, and admin actions.", styles),
        bullet("Reservation SQL is parameterized and checks stock and listing status atomically.", styles),
        bullet("Image uploads accept JPEG, PNG, or WebP only; file signatures and 5 MB per-file size are checked, with a five-image limit.", styles),
        bullet("Mutation errors use explicit user-facing messages; API errors use a consistent JSON error object.", styles),
        heading("Image delivery", styles, 2),
        p(
            "Seeded demonstration images are local files in public/demo-products and are displayed through "
            "next/image. Vendor uploads are written to public/uploads and stored as product image records. "
            "This local volume is suitable for development and demonstrations, but a production deployment "
            "must use durable shared/object storage.",
            styles["Body"],
        ),
        figure("Figure 6. Vendor product form showing validated product details and image upload controls.", height=35 * mm),
        PageBreak(),

        heading("9. Verification and Local Operation", styles),
        p(
            "Verification was performed against a running local PostgreSQL 16 instance and the Next.js "
            "development server. The database migration applied successfully. The seed reported exactly "
            "500 users, 50 vendors, 2,000 products, 5,000 orders, and 30 reviews. The database health "
            "endpoint returned a connected status; the catalogue returned HTTP 200 and local demo images "
            "were served successfully.",
            styles["Body"],
        ),
        make_table(
            [
                ["Check", "Result"],
                ["Prisma schema validation and client generation", "Passed"],
                ["Database migration and seed", "Passed; required dataset counts confirmed"],
                ["TypeScript typecheck", "Passed after the catalogue cache timestamp fix"],
                ["Unit tests", "19 passed"],
                ["Concurrent last-unit reservation", "Passed; one success and one conflict"],
                ["Registration -> browse -> reserve -> order", "Passed in the integrated browser"],
                ["Standalone Playwright run", "Not completed; local Chromium executable was missing"],
                ["Full production build / lint", "Not reported as passed"],
            ],
            [67 * mm, usable_width - 67 * mm],
            styles,
            small=True,
        ),
        figure("Figure 7. Running application health response and seeded marketplace catalogue.", height=35 * mm),
        heading("Run locally", styles, 2),
        code(
            """# From the CampusMart directory
../postgres/Postgres.app/Contents/Versions/16/bin/pg_ctl \\
  -D ../postgres/data -l ../postgres/postgres.log start
npm install
npm run db:deploy
npm run db:seed
npm run dev
# Open http://localhost:3000""",
            styles,
        ),
        p(
            "The local demo buyer is buyer@campusmart.test and the seeded demo password is "
            "CampusMart123!. These development credentials must not be used in a deployed environment.",
            styles["Small"],
        ),
        PageBreak(),

        heading("10. Performance Strategy and Measurement Status", styles),
        p(
            "The codebase includes a query-plan worksheet at prisma/performance/queries.sql. It covers "
            "a public filtered catalogue join, a vendor's published listings, and buyer order history. "
            "The worksheet captures baseline EXPLAIN (ANALYZE, BUFFERS) output without selected indexes, "
            "creates the intended indexes, and is designed to be rerun for comparison. It must only be "
            "run against a disposable database because it drops indexes during baseline capture.",
            styles["Body"],
        ),
        p(
            "The catalogue uses keyset cursors rather than OFFSET. Its product query includes vendor, "
            "category, and the first image in the same Prisma query to avoid per-row follow-up reads. "
            "A dedicated performance report should still record query counts and deep-page comparisons "
            "before claiming measured N+1 or pagination improvements.",
            styles["Body"],
        ),
        figure("Figure 8. Before-and-after query-plan or page-depth comparison for the seeded dataset.", height=48 * mm),
        make_table(
            [
                ["Evidence item", "Current state"],
                ["Seed volume", "Verified at assignment scale."],
                ["EXPLAIN ANALYZE plans and timings", "SQL prepared; output not captured in this report."],
                ["N+1 query count before/after", "Not measured."],
                ["Keyset pagination", "Implemented; comparative OFFSET/deep-page timing not recorded."],
                ["Lighthouse mobile targets", "Targets are specified by the assignment; scores have not been recorded."],
                ["Bundle analysis and before/after size", "Analyzer command is configured; measurements are not recorded."],
            ],
            [65 * mm, usable_width - 65 * mm],
            styles,
            small=True,
        ),
        p(
            "No fabricated timing, Lighthouse score, or bundle-size result is included. These values remain "
            "unverified and should only be reported after running the project measurement commands.",
            styles["Callout"],
        ),
        PageBreak(),

        heading("11. Monitoring, Deployment, and Operational Readiness", styles),
        heading("Health and request logging", styles, 2),
        p(
            "API route handlers use structured JSON request logs with event name, method, path, status, "
            "and duration in milliseconds. The health endpoint performs a database ping and reports "
            "database unavailability with HTTP 503. Dedicated slow-query logging and pg_stat_statements "
            "evidence are not configured, so database-level slow-query monitoring remains incomplete.",
            styles["Body"],
        ),
        figure("Figure 9. Database-backed health endpoint returning a successful local readiness check.", height=32 * mm),
        heading("Deployment status", styles, 2),
        p(
            "The public GitHub URL supplied for this project is the source repository: "
            f"<link href=\"{REPOSITORY_URL}\" color=\"#1769AA\">{REPOSITORY_URL}</link>. "
            "It is not a public deployment of the web application. No production host, public app URL, "
            "production database, persistent image service, or production ISR verification is configured.",
            styles["Body"],
            raw=True,
        ),
        make_table(
            [
                ["Operational item", "Status"],
                ["Source repository", "Public GitHub repository supplied by the team."],
                ["Local development", "Verified with PostgreSQL 16 and the Next.js development server."],
                ["Production hosting and database", "Not configured."],
                ["Production secrets and connection pooling", "Deployment configuration remains to be supplied."],
                ["Durable uploaded-image storage", "Local filesystem only; object storage is a production requirement."],
                ["Production cache revalidation", "Endpoint implemented; production behavior not tested."],
                ["Live demo and recording", "No deployed URL or recorded demo is included."],
            ],
            [64 * mm, usable_width - 64 * mm],
            styles,
            small=True,
        ),
        p(
            "The report intentionally identifies the GitHub project as source code and does not present "
            "localhost or the repository page as a deployed application.",
            styles["Callout"],
        ),
        PageBreak(),

        heading("12. Conclusion and Evidence Checklist", styles),
        p(
            "CampusMart implements the required marketplace foundation and principal workflows: public "
            "discovery, role-based user areas, database persistence, search and cursor pagination, vendor "
            "management, admin moderation, secure sessions, image upload handling, reviews, wishlists, "
            "stock polling, and concurrency-safe reservations. The seeded database meets the assignment's "
            "minimum data scale, and the core buyer reservation scenario has been exercised locally.",
            styles["Body"],
        ),
        p(
            "The remaining submission work is concentrated in measured performance evidence, a production "
            "deployment, a demo recording, and a small set of final implementation/verification gaps. "
            "The project is therefore functional locally, but the overall assignment is not yet fully "
            "complete against every delivery requirement.",
            styles["Body"],
        ),
        make_table(
            [
                ["Final item", "Status"],
                ["Core local application workflows", "Implemented and locally exercised."],
                ["Assignment-scale database seed", "Verified."],
                ["Automated unit and concurrency checks", "Unit suite and concurrency script passed."],
                ["Standalone browser automation", "Playwright browser dependency must be installed before the scripted E2E test can run."],
                ["Vendor/category Open Graph images", "Still to add."],
                ["Query, Lighthouse, and bundle evidence", "Still to measure and attach."],
                ["Production deployment and public application URL", "Still to configure."],
                ["5-8 minute demonstration video", "Still to record."],
            ],
            [71 * mm, usable_width - 71 * mm],
            styles,
            small=True,
        ),
        heading("References", styles, 2),
        p(
            "1. COMSATS University Islamabad, Department of Computer Science. AWT (CSC337) Semester "
            "Project: CampusMart, Multi-Vendor Campus Marketplace, provided project brief.",
            styles["Small"],
        ),
        p(
            f"2. CampusMart source repository: <link href=\"{REPOSITORY_URL}\" color=\"#1769AA\">"
            f"{REPOSITORY_URL}</link>.",
            styles["Small"],
            raw=True,
        ),
        p(
            "3. Next.js 16 documentation installed with the project, Prisma schema/migration, and "
            "repository README were used to describe implementation behavior.",
            styles["Small"],
        ),
        Spacer(1, 2 * mm),
        HRFlowable(width="100%", thickness=0.8, color=LINE),
        Spacer(1, 2 * mm),
        Paragraph("End of report", styles["Caption"]),
    ])


def generate(output: Path):
    output.parent.mkdir(parents=True, exist_ok=True)
    styles = build_styles()
    story = []
    add_cover(story, styles)
    add_contents(story, styles)
    add_sections(story, styles)
    document = CampusMartReport(output)
    document.multiBuild(story, maxPasses=5)


def main():
    parser = argparse.ArgumentParser(description="Generate the CampusMart technical project report PDF.")
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help=f"PDF output path (default: {DEFAULT_OUTPUT})",
    )
    args = parser.parse_args()
    generate(args.output.expanduser().resolve())
    print(f"Generated {args.output.expanduser().resolve()}")


if __name__ == "__main__":
    main()
