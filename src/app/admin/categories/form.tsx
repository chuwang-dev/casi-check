'use client';

import { useState } from 'react';
import { createOrUpdateCategory } from '../../actions';

export function CategoryForm({ category }: { category?: { id?: string; name?: string; description?: string | null; imageUrl?: string | null } }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      action={async (formData) => {
        const result = await createOrUpdateCategory(formData);
        setMessage(result.success ? 'Category saved successfully.' : result.error ?? 'Unable to save category.');
      }}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      encType="multipart/form-data"
    >
      <input type="hidden" name="id" defaultValue={category?.id ?? ''} />

      {message ? <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Category name</label>
          <input name="name" defaultValue={category?.name ?? ''} required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Image URL</label>
          <input name="imageUrl" defaultValue={category?.imageUrl ?? ''} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
        <textarea name="description" defaultValue={category?.description ?? ''} rows={4} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Upload image</label>
        <input type="file" name="imageFile" accept="image/*" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <button type="submit" className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
        Save category
      </button>
    </form>
  );
}
