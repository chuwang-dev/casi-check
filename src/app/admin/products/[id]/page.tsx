import { notFound } from 'next/navigation';
import { db } from '../../../../lib/db';
import { ProductForm } from '../form';

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const product = await db.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) {
    notFound();
  }

  const categories = await db.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Catalog</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Edit product</h2>
      </div>

      <ProductForm
        categories={categories}
        product={{
          ...product,
          compareAt: product.compareAt ? Number(product.compareAt) : 0,
          price: Number(product.price),
          categoryId: product.categoryId,
        }}
      />
    </div>
  );
}
