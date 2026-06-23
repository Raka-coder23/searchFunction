const API_URL = '/api/products';
const PAGE_SIZE = 20;

export async function fetchProducts({ category, cursor, snapshot, limit = PAGE_SIZE }) {
  const params = new URLSearchParams({ limit: String(limit) });

  if (category) params.set('category', category);
  if (cursor) params.set('cursor', cursor);
  if (snapshot) params.set('snapshot', snapshot);

  const res = await fetch(`${API_URL}?${params}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || 'Failed to fetch products');
  }

  return res.json();
}
