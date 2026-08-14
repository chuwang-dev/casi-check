import { db } from '../../../../lib/db';
import { CategoryForm } from '../form';

export default async function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Catalog</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Add new category</h2>
      </div>

      <CategoryForm />
    </div>
  );
}
