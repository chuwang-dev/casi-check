import { db } from '@/lib/db';
import { ProductsClient } from './products-client';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: { status: 'ACTIVE' },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.category.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Auto Parts Catalog</h1>
          <p className="mt-2 text-slate-600">Browse our complete selection of genuine auto parts and accessories.</p>
        </div>

        <ProductsClient initialProducts={products} categories={categories} />
      </div>
    </main>
  );
}
