'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  fetchProducts,
  UnauthorizedError,
  ForbiddenError,
  ValidationError,
} from '@/lib/api';
import type { Product } from '@/lib/schemas/product.schema';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; products: Product[] };

export default function ProductsPage() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({ status: 'loading' });
      try {
        const products = await fetchProducts();
        if (!cancelled) {
          setState({ status: 'loaded', products });
        }
      } catch (err) {
        if (cancelled) return;

        if (err instanceof UnauthorizedError) {
          setState({ status: 'error', message: 'Your session has expired. Please sign in again.' });
        } else if (err instanceof ForbiddenError) {
          setState({ status: 'error', message: "You don't have permission to view these products." });
        } else if (err instanceof ValidationError) {
          setState({ status: 'error', message: 'The server returned data in an unexpected format.' });
        } else if (err instanceof Error) {
          setState({ status: 'error', message: err.message });
        } else {
          setState({ status: 'error', message: 'Something went wrong loading products.' });
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (state.status !== 'loaded') return [];
    const q = search.trim().toLowerCase();
    if (!q) return state.products;
    return state.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [state, search]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="text-2xl font-semibold mb-6">Products</h1>

      {state.status === 'loaded' && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or description..."
          className="mb-6 w-full rounded-md border px-3 py-2 text-sm"
        />
      )}

      {state.status === 'loading' && (
        <p className="text-sm text-muted-foreground">Loading products…</p>
      )}

      {state.status === 'error' && (
        <p className="text-sm text-red-600" role="alert">
          {state.message}
        </p>
      )}

      {state.status === 'loaded' && filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {search
            ? `No products match "${search}".`
            : 'No products yet.'}
        </p>
      )}

      {state.status === 'loaded' && filtered.length > 0 && (
        <ul className="divide-y rounded-md border">
          {filtered.map((product) => (
            <li key={product.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-muted-foreground">{product.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm capitalize text-muted-foreground">{product.status}</span>
                <span className="font-medium">${product.price.toFixed(2)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}