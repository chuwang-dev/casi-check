import { notFound } from 'next/navigation';
import { db } from '../../../../lib/db';
import { CategoryForm } from '../form';

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const category = await db.category.findUnique({
    where: { id },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Catalog</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Edit category</h2>
      </div>

      <CategoryForm category={category} />
    </div>
  );
}
