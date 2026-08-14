import { Meilisearch } from 'meilisearch';

const host = process.env.MEILISEARCH_HOST ?? 'http://127.0.0.1:7700';
const key = process.env.MEILISEARCH_KEY ?? '';

export const meilisearch = new Meilisearch({ host, apiKey: key });

export const SEARCH_INDEX = 'products';

async function ensureSearchIndex() {
  try {
    const index = meilisearch.index(SEARCH_INDEX);
    const indexInfo = await index.getRawInfo().catch(() => null);

    if (!indexInfo) {
      await meilisearch.createIndex(SEARCH_INDEX, { primaryKey: 'id' });
      await index.updateSearchableAttributes(['name', 'description', 'category']);
      await index.updateFilterableAttributes(['category']);
      await index.updateSortableAttributes(['price']);
    }
  } catch (error) {
    console.warn('Meilisearch index initialization skipped:', error);
  }
}

export async function syncProductSearchIndex(product: {
  id: string;
  name: string;
  description?: string | null;
  category?: { name?: string | null } | null;
  price: number | string;
  imageUrl?: string | null;
}) {
  try {
    await ensureSearchIndex();
    const index = meilisearch.index(SEARCH_INDEX);
    await index.addDocuments([
      {
        id: product.id,
        name: product.name,
        description: product.description ?? '',
        category: product.category?.name ?? '',
        price: Number(product.price),
        imageUrl: product.imageUrl ?? '',
      },
    ]);
  } catch (error) {
    console.warn('Meilisearch sync skipped:', error);
  }
}

export async function searchProducts(query: string) {
  if (!query.trim()) {
    return [];
  }

  try {
    await ensureSearchIndex();
    const results = await meilisearch.index(SEARCH_INDEX).search(query, { limit: 10 });
    return results.hits ?? [];
  } catch (error) {
    console.warn('Meilisearch search failed:', error);
    return [];
  }
}
