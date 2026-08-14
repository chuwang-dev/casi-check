import { db } from '../../../../lib/db';
import { ProductForm } from '../form';

export default async function NewProductPage() {
  const categories = await db.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Catalog</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Add new product</h2>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
