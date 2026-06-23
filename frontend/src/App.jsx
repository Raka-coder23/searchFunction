import { useEffect, useState } from 'react';
import { fetchProducts } from './api/products';
import { CATEGORIES } from './constants/categories';

const PAGE_SIZE = 20;

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'INR',
  }).format(price);
}

function formatDate(date) {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [category, setCategory] = useState('');
  const [products, setProducts] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Load first page when category changes
  useEffect(() => {
    let cancelled = false;

    async function loadFirstPage() {
      setLoading(true);
      setError(null);
      setProducts([]);
      setSnapshot(null);
      setNextCursor(null);
      setHasMore(false);

      try {
        const data = await fetchProducts({
          category: category || undefined,
          limit: PAGE_SIZE,
        });

        if (cancelled) return;

        setProducts(data.products);
        setSnapshot(data.snapshot);
        setNextCursor(data.nextCursor);
        setHasMore(data.hasMore);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadFirstPage();
    return () => {
      cancelled = true;
    };
  }, [category]);

  async function handleLoadMore() {
    if (!nextCursor || !snapshot || loadingMore) return;

    setLoadingMore(true);
    setError(null);

    try {
      const data = await fetchProducts({
        category: category || undefined,
        cursor: nextCursor,
        snapshot,
        limit: PAGE_SIZE,
      });

      setProducts((prev) => [...prev, ...data.products]);
      setNextCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Product Browser</h1>
        <p className="subtitle">
          Browse 200,000 products · newest first · stable snapshot pagination
        </p>
      </header>

      <div className="controls">
        <label htmlFor="category">Filter by category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={loading}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <span className="count">
          {loading ? 'Loading...' : `${products.length} loaded`}
        </span>
      </div>

      {snapshot && (
        <p className="snapshot">
          Snapshot: {formatDate(snapshot)} — keeps list stable while data changes
        </p>
      )}

      {error && <div className="error">{error}</div>}

      {loading ? (
        <p className="status">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="status">No products found.</p>
      ) : (
        <ul className="product-list">
          {products.map((product) => (
            <li key={product._id} className="product-card">
              <div className="product-main">
                <strong>{product.name}</strong>
                <span className="price">{formatPrice(product.price)}</span>
              </div>
              <div className="product-meta">
                <span className="badge">{product.category}</span>
                <span>Updated: {formatDate(product.updatedAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hasMore && !loading && (
        <button
          className="load-more"
          onClick={handleLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? 'Loading...' : 'Load more'}
        </button>
      )}
    </div>
  );
}
