'use client';

import { useState } from 'react';
import { createOrUpdateProduct } from '../../actions';

export function ProductForm({ categories, product }: { categories: Array<{ id: string; name: string }>; product?: any }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      action={async (formData) => {
        const result = await createOrUpdateProduct(formData);
        setMessage(result.success ? 'Product saved successfully.' : result.error ?? 'Unable to save product.');
      }}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      encType="multipart/form-data"
    >
      <input type="hidden" name="id" defaultValue={product?.id ?? ''} />

      {message ? <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Product name</label>
          <input name="name" defaultValue={product?.name ?? ''} required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">SKU</label>
          <input name="sku" defaultValue={product?.sku ?? ''} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
        <textarea name="description" defaultValue={product?.description ?? ''} rows={4} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Price</label>
          <input name="price" type="number" min="1" defaultValue={product?.price ?? 0} required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Compare at</label>
          <input name="compareAt" type="number" min="0" defaultValue={product?.compareAt ?? 0} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Stock</label>
          <input name="stock" type="number" min="0" defaultValue={product?.stock ?? 0} required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
          <select name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id ?? ''} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Image URL</label>
          <input name="imageUrl" defaultValue={product?.imageUrl ?? ''} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Upload image</label>
        <input type="file" name="imageFile" accept="image/*" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
        <select name="status" defaultValue={product?.status ?? 'ACTIVE'} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="ACTIVE">Active</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      <button type="submit" className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
        Save product
      </button>
    </form>
  );
}
