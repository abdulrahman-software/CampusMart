import { OrderStatus, PrismaClient, ProductStatus, Role, VendorStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const db = new PrismaClient();
const password = "CampusMart123!";
const imageDirectory = join(process.cwd(), "public", "demo-products");

const demoImages = {
  books: {
    fileName: "books.jpg",
    url: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
  },
  library: {
    fileName: "library.jpg",
    url: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
  },
  computer: {
    fileName: "computer.jpg",
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  },
  audio: {
    fileName: "audio.jpg",
    url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  },
  sneakers: {
    fileName: "sneakers.jpg",
    url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  },
  apparel: {
    fileName: "apparel.jpg",
    url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  },
  stationery: {
    fileName: "stationery.jpg",
    url: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=800&q=80",
  },
  coffee: {
    fileName: "coffee.jpg",
    url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
  },
  backpack: {
    fileName: "backpack.jpg",
    url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  },
  study: {
    fileName: "study.jpg",
    url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80",
  },
} as const;

type DemoImageKey = keyof typeof demoImages;

const vendors = [
  { name: "North Star Books", description: "Affordable course texts, carefully chosen for curious minds." },
  { name: "The Reading Room", description: "Great reads and second-hand books ready for a new chapter." },
  { name: "Circuit & Co.", description: "Practical tech accessories for study, work, and everyday life." },
  { name: "DeskMate Studio", description: "Small upgrades that make a student desk work better." },
  { name: "Campus Threads", description: "Comfortable campus clothing made for long days and late nights." },
  { name: "The Paper Trail", description: "Reliable notebooks and stationery for every class." },
  { name: "Study Break Coffee", description: "Fresh coffee and thoughtful gifts for your next study break." },
  { name: "Byte Bazaar", description: "Useful, tested electronics at student-friendly prices." },
  { name: "The Green Shelf", description: "Pre-loved books and sustainable finds for campus life." },
  { name: "COMSATS Print Lab", description: "Clear, creative printing and design services for student projects." },
  { name: "Second Chapter Books", description: "Quality used textbooks and fiction, passed on with care." },
  { name: "Pixel & Paper", description: "Creative supplies and practical tools for visual thinkers." },
  { name: "Freshers' Finds", description: "Everyday essentials to help new students settle in." },
  { name: "TechNest", description: "Compact technology and accessories for your study setup." },
  { name: "The Tote Workshop", description: "Reusable bags and useful accessories for busy days." },
  { name: "Campus Camera Club", description: "Photography sessions and creative services by student makers." },
  { name: "The Revision Room", description: "Revision guides, flash cards, and focused study supplies." },
  { name: "The Little Book Cart", description: "A friendly collection of affordable books for campus readers." },
  { name: "Quiet Study Supplies", description: "Simple, dependable tools for focused study sessions." },
  { name: "Switchboard Audio", description: "Headphones and audio gear for the commute and the library." },
  { name: "Everyday Essentials", description: "Useful picks for dorm rooms, backpacks, and daily routines." },
  { name: "Makers' Corner", description: "Creative materials and thoughtful gifts made by students." },
  { name: "The Hoodie House", description: "Soft layers and casual campus wear in easy everyday styles." },
  { name: "SmartStart Stationery", description: "Organised notes start with the right pens, paper, and planner." },
  { name: "Bluebird Books", description: "A bright mix of science, stories, and course favourites." },
  { name: "Plugged In", description: "Chargers, hubs, and small tech fixes for student life." },
  { name: "Pocket Tutors", description: "Friendly one-to-one tutoring for challenging course topics." },
  { name: "The Design Desk", description: "Clean, creative design support for societies and student projects." },
  { name: "Bookworm Collective", description: "Popular reads and pre-loved titles shared by campus readers." },
  { name: "The Campus Closet", description: "Good-condition clothing and accessories at fair prices." },
  { name: "The Gift Shelf", description: "Small, useful gifts for friends, classmates, and club events." },
  { name: "Paper & Pine", description: "Well-made stationery and desk goods with a calm, simple style." },
  { name: "The Audio Nook", description: "Everyday listening gear selected for comfort and value." },
  { name: "Laptop Lab", description: "Workstation accessories for a more comfortable study setup." },
  { name: "Study Buddy Services", description: "Helpful tutoring sessions led by experienced students." },
  { name: "The Sneaker Stand", description: "Comfortable footwear for walking between classes." },
  { name: "Coffee & Concepts", description: "Coffee-themed gifts and picks for creative study breaks." },
  { name: "The Daily Planner", description: "Planners and paper tools for turning busy weeks into clear plans." },
  { name: "Open Book Society", description: "A community-run selection of books worth passing along." },
  { name: "The Tech Table", description: "Reliable small electronics for your desk and backpack." },
  { name: "Fresh Page Prints", description: "Student-friendly poster, print, and layout services." },
  { name: "The Craft Corner", description: "Handmade details and creative supplies from campus makers." },
  { name: "North Campus Apparel", description: "Easy campus layers and everyday essentials." },
  { name: "Little Lens Studio", description: "Approachable photo sessions for portfolios and societies." },
  { name: "The Exam Kit", description: "Last-minute revision essentials, all in one place." },
  { name: "The Reuse Rack", description: "Pre-loved clothing and accessories given another life." },
  { name: "The Study Spot", description: "Desk accessories and practical tools for better focus." },
  { name: "Bright Idea Design", description: "Simple, polished graphics for student teams and events." },
  { name: "The Campus Courier", description: "Convenient campus services for busy students." },
  { name: "Union Bookshop", description: "A dependable selection of course books and campus favourites." },
];

const buyerNames = [
  "Amina Rahman", "Hamza Ali", "Sara Khan", "Usman Malik", "Zoya Ahmed", "Bilal Hussain",
  "Hira Shah", "Omar Siddiqui", "Mariam Iqbal", "Saad Farooq", "Noor Abbas", "Daniyal Raza",
  "Mehak Tariq", "Fahad Qureshi", "Anaya Sheikh", "Rayan Javed",
];

const categories = [
  { path: "books", slug: "books", name: "Books" },
  { path: "books/engineering", slug: "engineering", name: "Engineering", parentPath: "books" },
  { path: "books/science", slug: "science", name: "Science", parentPath: "books" },
  { path: "books/fiction", slug: "fiction", name: "Fiction", parentPath: "books" },
  { path: "books/business", slug: "business", name: "Business", parentPath: "books" },
  { path: "electronics", slug: "electronics", name: "Electronics" },
  { path: "electronics/audio", slug: "audio", name: "Audio", parentPath: "electronics" },
  { path: "electronics/accessories", slug: "accessories", name: "Accessories", parentPath: "electronics" },
  { path: "electronics/computing", slug: "computing", name: "Computing", parentPath: "electronics" },
  { path: "stationery", slug: "stationery", name: "Stationery" },
  { path: "stationery/planners", slug: "planners", name: "Planners & Paper", parentPath: "stationery" },
  { path: "clothing", slug: "clothing", name: "Clothing" },
  { path: "clothing/bags", slug: "bags", name: "Bags & Accessories", parentPath: "clothing" },
  { path: "services", slug: "services", name: "Services" },
  { path: "services/tutoring", slug: "tutoring", name: "Tutoring", parentPath: "services" },
  { path: "services/creative", slug: "creative", name: "Creative Services", parentPath: "services" },
];

const demoProducts: {
  title: string;
  description: string;
  categoryPath: string;
  image: DemoImageKey;
  priceCents: number;
}[] = [
  { title: "Calculus: Early Transcendentals", description: "A clear, comprehensive calculus text for first-year engineering and science courses.", categoryPath: "books/engineering", image: "books", priceCents: 585_000 },
  { title: "Introduction to Algorithms", description: "A respected reference for data structures, algorithms, and problem-solving.", categoryPath: "books/engineering", image: "library", priceCents: 720_000 },
  { title: "The Pragmatic Programmer", description: "Practical advice for writing better software and building a lasting engineering career.", categoryPath: "books/engineering", image: "books", priceCents: 495_000 },
  { title: "Clean Code", description: "A hands-on guide to readable, maintainable software and thoughtful coding habits.", categoryPath: "books/engineering", image: "library", priceCents: 425_000 },
  { title: "A Brief History of Time", description: "An accessible journey through the biggest questions in physics and cosmology.", categoryPath: "books/science", image: "books", priceCents: 1_850_00 },
  { title: "The Design of Everyday Things", description: "A memorable introduction to human-centred design and how products communicate.", categoryPath: "books/business", image: "library", priceCents: 3_250_00 },
  { title: "Deep Work", description: "A practical guide to focused work in a world full of distractions.", categoryPath: "books/business", image: "study", priceCents: 2_450_00 },
  { title: "The Alchemist", description: "A much-loved story about curiosity, courage, and following a personal journey.", categoryPath: "books/fiction", image: "books", priceCents: 1_650_00 },
  { title: "Atomic Habits", description: "Small, actionable ideas for building better routines one day at a time.", categoryPath: "books/business", image: "library", priceCents: 2_650_00 },
  { title: "Business Model Generation", description: "A visual toolkit for exploring and presenting business ideas.", categoryPath: "books/business", image: "study", priceCents: 3_950_00 },
  { title: "Studio Wireless Headphones", description: "Comfortable over-ear headphones for lectures, commutes, and focused study.", categoryPath: "electronics/audio", image: "audio", priceCents: 8_990_00 },
  { title: "Compact Bluetooth Speaker", description: "A portable speaker with clear sound for your room or a small get-together.", categoryPath: "electronics/audio", image: "audio", priceCents: 4_250_00 },
  { title: "Wireless Mouse", description: "A responsive, comfortable mouse with a compact shape for everyday work.", categoryPath: "electronics/accessories", image: "computer", priceCents: 2_150_00 },
  { title: "Mechanical Keyboard", description: "A sturdy full-size keyboard with tactile keys for long study sessions.", categoryPath: "electronics/accessories", image: "computer", priceCents: 6_450_00 },
  { title: "7-in-1 USB-C Hub", description: "Add useful ports for displays, storage, and accessories with one compact hub.", categoryPath: "electronics/accessories", image: "computer", priceCents: 3_750_00 },
  { title: "Portable SSD, 1 TB", description: "Fast portable storage for class projects, creative work, and backups.", categoryPath: "electronics/computing", image: "computer", priceCents: 12_500_00 },
  { title: "Adjustable Laptop Stand", description: "Raise your screen to a comfortable height with a foldable aluminium stand.", categoryPath: "electronics/computing", image: "study", priceCents: 3_250_00 },
  { title: "USB-C Power Bank", description: "A dependable backup battery for long days away from a power outlet.", categoryPath: "electronics/accessories", image: "backpack", priceCents: 4_850_00 },
  { title: "Engineering Graph Notebook", description: "A durable grid notebook for diagrams, calculations, and lab notes.", categoryPath: "stationery/planners", image: "stationery", priceCents: 650_00 },
  { title: "Campus Weekly Planner", description: "A clean weekly layout with space for classes, deadlines, and priorities.", categoryPath: "stationery/planners", image: "study", priceCents: 1_150_00 },
  { title: "Fine-Tip Highlighter Set", description: "A coordinated set of quick-drying highlighters for tidy revision notes.", categoryPath: "stationery", image: "stationery", priceCents: 850_00 },
  { title: "Mechanical Pencil Set", description: "A reliable pencil set with refill leads for sketching and problem sets.", categoryPath: "stationery", image: "stationery", priceCents: 725_00 },
  { title: "Exam Revision Flash Cards", description: "Reusable lined cards for definitions, formulas, and quick recall practice.", categoryPath: "stationery", image: "books", priceCents: 450_00 },
  { title: "COMSATS Campus Hoodie", description: "A soft, mid-weight hoodie for cool lecture halls and evening study.", categoryPath: "clothing", image: "apparel", priceCents: 3_850_00 },
  { title: "Everyday Canvas Tote", description: "A sturdy reusable tote with room for a notebook, water bottle, and essentials.", categoryPath: "clothing/bags", image: "backpack", priceCents: 1_250_00 },
  { title: "Campus Running Sneakers", description: "Lightweight everyday trainers for walks between classes and weekend errands.", categoryPath: "clothing", image: "sneakers", priceCents: 5_750_00 },
  { title: "CampusMart Classic Tee", description: "A comfortable cotton-blend T-shirt with a simple, easy-to-style fit.", categoryPath: "clothing", image: "apparel", priceCents: 1_650_00 },
  { title: "One-to-One Calculus Tutoring", description: "A focused 60-minute tutoring session covering the calculus topic you choose.", categoryPath: "services/tutoring", image: "study", priceCents: 2_000_00 },
  { title: "Student Portfolio Photo Session", description: "A relaxed 30-minute portrait session with edited digital images included.", categoryPath: "services/creative", image: "computer", priceCents: 3_500_00 },
  { title: "Society Poster Design", description: "A polished, print-ready event poster designed around your society's brief.", categoryPath: "services/creative", image: "stationery", priceCents: 2_750_00 },
];

const reviewBodies = [
  "Exactly what I needed for this semester. The condition and description were both accurate.",
  "Great value and easy to use. The vendor was helpful when I had a question.",
  "A useful campus find; it arrived in good shape and has held up well.",
  "Clear, practical, and worth the price. I would happily recommend it.",
  "Made my study setup a little better. Pickup was straightforward too.",
  "Good quality for a student budget. The photos matched what I received.",
];

async function inBatches<T, R>(items: T[], size: number, action: (item: T, index: number) => Promise<R>) {
  const results: R[] = [];
  for (let start = 0; start < items.length; start += size) {
    results.push(...await Promise.all(items.slice(start, start + size).map((item, index) => action(item, start + index))));
  }
  return results;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function downloadDemoImages() {
  await mkdir(imageDirectory, { recursive: true });
  const existingFiles = new Set(await readdir(imageDirectory));

  for (const image of Object.values(demoImages)) {
    if (existingFiles.has(image.fileName)) continue;

    let response: Response;
    try {
      response = await fetch(image.url, { signal: AbortSignal.timeout(30_000) });
    } catch (error) {
      throw new Error(`Could not download demo image ${image.fileName}. Check the internet connection and retry.`, { cause: error });
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok || !contentType.startsWith("image/")) {
      throw new Error(`Could not download ${image.fileName}: received HTTP ${response.status} (${contentType || "unknown content type"}).`);
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > 5 * 1024 * 1024) {
      throw new Error(`Downloaded image ${image.fileName} has an unexpected size (${bytes.length} bytes).`);
    }

    await writeFile(join(imageDirectory, image.fileName), bytes);
    existingFiles.add(image.fileName);
    console.info(`Downloaded demo image ${image.fileName}.`);
  }
}

async function main() {
  await downloadDemoImages();
  const passwordHash = await bcrypt.hash(password, 12);

  const buyer = await db.user.upsert({
    where: { email: "buyer@campusmart.test" },
    update: { name: "Demo Buyer", role: Role.BUYER, passwordHash },
    create: { email: "buyer@campusmart.test", name: "Demo Buyer", passwordHash },
  });
  await db.user.upsert({
    where: { email: "admin@campusmart.test" },
    update: { name: "Campus Admin", role: Role.ADMIN, passwordHash },
    create: { email: "admin@campusmart.test", name: "Campus Admin", passwordHash, role: Role.ADMIN },
  });

  const vendorUsers = await inBatches(vendors, 25, (vendor, index) => {
    const vendorIndex = index + 1;
    return db.user.upsert({
      where: { email: `vendor${vendorIndex}@campusmart.test` },
      update: { name: vendor.name, role: Role.VENDOR, passwordHash },
      create: {
        email: `vendor${vendorIndex}@campusmart.test`,
        name: vendor.name,
        passwordHash,
        role: Role.VENDOR,
      },
    });
  });

  const vendorRows = await Promise.all(vendors.map(async (vendor, index) => db.vendor.upsert({
    where: { ownerId: vendorUsers[index].id },
    update: {
      slug: slugify(vendor.name),
      name: vendor.name,
      description: vendor.description,
      status: VendorStatus.APPROVED,
    },
    create: {
      ownerId: vendorUsers[index].id,
      slug: slugify(vendor.name),
      name: vendor.name,
      description: vendor.description,
      status: VendorStatus.APPROVED,
    },
  })));
  const vendorIds = vendorRows.map((vendor) => vendor.id);

  const buyers = await inBatches(Array.from({ length: 448 }, (_, index) => index + 1), 50, (index) => {
    const name = buyerNames[(index - 1) % buyerNames.length];
    return db.user.upsert({
      where: { email: `buyer${index}@campusmart.test` },
      update: { name, role: Role.BUYER, passwordHash },
      create: {
        email: `buyer${index}@campusmart.test`,
        name,
        passwordHash,
      },
    });
  });
  const buyerIds = [buyer.id, ...buyers.map((user) => user.id)];

  const categoryIds = new Map<string, string>();
  for (const category of categories) {
    let parentId: string | null = null;
    if (category.parentPath) {
      const parent = categoryIds.get(category.parentPath);
      if (!parent) throw new Error(`Category parent "${category.parentPath}" must be seeded before "${category.path}".`);
      parentId = parent;
    }

    const row = await db.category.upsert({
      where: { path: category.path },
      update: { slug: category.slug, name: category.name, parentId },
      create: { path: category.path, slug: category.slug, name: category.name, parentId },
    });
    categoryIds.set(category.path, row.id);
  }

  const productRows = Array.from({ length: 2_000 }, (_, offset) => {
    const productNumber = offset + 1;
    const template = demoProducts[offset % demoProducts.length];
    const categoryId = categoryIds.get(template.categoryPath);
    if (!categoryId) throw new Error(`Unknown category "${template.categoryPath}" for "${template.title}".`);
    const copyNumber = Math.floor(offset / demoProducts.length);

    return {
      id: `seed-product-${String(productNumber).padStart(4, "0")}`,
      vendorId: vendorIds[offset % vendorIds.length],
      categoryId,
      title: copyNumber === 0 ? template.title : `${template.title} - Campus listing ${copyNumber + 1}`,
      description: template.description,
      priceCents: template.priceCents + copyNumber * 250,
      stock: (offset % 9) + 2,
      status: ProductStatus.PUBLISHED,
      createdAt: new Date(Date.now() - offset * 30_000),
      updatedAt: new Date(),
      imageUrl: `/demo-products/${demoImages[template.image].fileName}`,
    };
  });

  const products = productRows.map(({ imageUrl: _imageUrl, ...product }) => product);
  await inBatches(products, 50, ({ id, ...data }) => db.product.upsert({
    where: { id },
    create: { id, ...data },
    update: data,
  }));

  const productImages = productRows.map((product) => ({
    id: `seed-image-${product.id}`,
    productId: product.id,
    url: product.imageUrl,
    position: 0,
  }));
  for (let start = 0; start < productImages.length; start += 500) {
    await db.productImage.createMany({ data: productImages.slice(start, start + 500), skipDuplicates: true });
  }

  const seededOrderIds = await db.order.deleteMany({ where: { id: { startsWith: "seed-order-" } } });
  const statuses = [OrderStatus.CONFIRMED, OrderStatus.RESERVED, OrderStatus.CANCELLED, OrderStatus.COMPLETED];
  const orderRows = Array.from({ length: 5_000 }, (_, offset) => {
    const product = products[offset % products.length];
    const quantity = (offset % 3) + 1;
    const status = offset < demoProducts.length
      ? OrderStatus.COMPLETED
      : statuses[(offset - demoProducts.length) % statuses.length];

    return {
      id: `seed-order-${String(offset + 1).padStart(5, "0")}`,
      buyerId: buyerIds[(offset + 1) % buyerIds.length],
      status,
      totalCents: product.priceCents * quantity,
      createdAt: new Date(Date.now() - (offset % 365) * 24 * 60 * 60 * 1000),
      productId: product.id,
      quantity,
      unitPriceCents: product.priceCents,
    };
  });

  const orders = orderRows.map(({ productId: _productId, quantity: _quantity, unitPriceCents: _unitPriceCents, ...order }) => order);
  const orderItems = orderRows.map(({ id, productId, quantity, unitPriceCents }) => ({
    id: `seed-order-item-${id.slice("seed-order-".length)}`,
    orderId: id,
    productId,
    quantity,
    unitPriceCents,
  }));
  for (let start = 0; start < orders.length; start += 1_000) {
    await db.order.createMany({ data: orders.slice(start, start + 1_000) });
    await db.orderItem.createMany({ data: orderItems.slice(start, start + 1_000) });
  }

  const reviews = products.slice(0, demoProducts.length).map((product, index) => ({
    productId: product.id,
    userId: buyerIds[(index + 1) % buyerIds.length],
    rating: index % 3 === 0 ? 5 : 4,
    body: reviewBodies[index % reviewBodies.length],
    createdAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000),
  }));
  await db.review.createMany({ data: reviews, skipDuplicates: true });

  const wishlist = products.slice(0, 8).map((product) => ({ userId: buyer.id, productId: product.id }));
  await db.wishlistItem.createMany({ data: wishlist, skipDuplicates: true });

  const counts = {
    users: await db.user.count(),
    vendors: await db.vendor.count(),
    products: await db.product.count({ where: { id: { startsWith: "seed-product-" } } }),
    orders: await db.order.count({ where: { id: { startsWith: "seed-order-" } } }),
    reviews: await db.review.count(),
  };
  console.info(`Seeded demo data: ${JSON.stringify(counts)}.`);
  console.info(`Demo buyer: buyer@campusmart.test / ${password}`);
  console.info(`Demo admin: admin@campusmart.test / ${password}`);
  console.info(`Refreshed ${seededOrderIds.count} prior seed orders.`);
}

main()
  .catch((error: unknown) => {
    console.error("Database seeding failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
