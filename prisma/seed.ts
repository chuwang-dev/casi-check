import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const engine = await db.category.upsert({
    where: { slug: 'engine-parts' },
    update: {},
    create: {
      name: 'Engine Parts',
      slug: 'engine-parts',
      description: 'Engine and performance components',
    },
  });

  const brake = await db.category.upsert({
    where: { slug: 'brakes' },
    update: {},
    create: {
      name: 'Brakes',
      slug: 'brakes',
      description: 'Brake pads, discs, and calipers',
    },
  });

  const suspension = await db.category.upsert({
    where: { slug: 'suspension' },
    update: {},
    create: {
      name: 'Suspension',
      slug: 'suspension',
      description: 'Suspension system components',
    },
  });

  const products = [
    {
      name: 'Front Hub Bearing',
      slug: 'front-hub-bearing',
      description: 'Premium OEM hub bearing designed for smooth wheel rotation.',
      price: 100000,
      compareAt: 120000,
      sku: 'HB-1001',
      stock: 22,
      categoryId: engine.id,
      imageUrl: '/images/car-bearing.webp',
    },
    {
      name: 'Brake Pad Set',
      slug: 'brake-pad-set',
      description: 'Durable pad set for confident stopping power.',
      price: 39000,
      compareAt: 45000,
      sku: 'BP-2001',
      stock: 40,
      categoryId: brake.id,
      imageUrl: '/images/brake-pad.jpg',
    },
    {
      name: 'Shock Absorber Kit',
      slug: 'shock-absorber-kit',
      description: 'Heavy-duty shock replacement with improved ride stability.',
      price: 160000,
      compareAt: 185000,
      sku: 'SA-3001',
      stock: 14,
      categoryId: suspension.id,
      imageUrl: '/images/radiator-1.jpg',
    },
  ];

  for (const product of products) {
    await db.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  console.log('Seed data synced successfully.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
