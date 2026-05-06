'use client';

import { FormEvent, useEffect, useState } from 'react';
import { api, listFromResponse, toQuery } from '@/lib/api';
import type { Category, Paginated, Product } from '@/lib/types';
import { ProductGrid } from '@/components/product/product-grid';
import { Loading } from '@/components/ui/status';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState({ q: '', category: '', min_price: '', max_price: '', available: '', featured: '', ordering: 'newest' });
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api<Paginated<Product> | Product[]>(`/products/${toQuery(filters)}`).then((data) => setProducts(listFromResponse(data))).finally(() => setLoading(false));
  };
  useEffect(() => { load(); api<Paginated<Category> | Category[]>('/categories/').then((data) => setCategories(listFromResponse(data))); }, []);
  function submit(e: FormEvent) { e.preventDefault(); load(); }

  return (
    <div className="container-shell py-10">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="font-black uppercase tracking-[.3em] text-[var(--brand-primary)]">Catalog</p><h1 className="hero-title text-5xl font-black">Products</h1></div></div>
      <form onSubmit={submit} className="card mb-8 grid gap-3 p-4 md:grid-cols-7">
        <input className="input md:col-span-2" placeholder="Search" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{categories.map((cat) => <option key={cat.id} value={cat.slug}>{cat.name}</option>)}</select>
        <input className="input" placeholder="Min" value={filters.min_price} onChange={(e) => setFilters({ ...filters, min_price: e.target.value })} />
        <input className="input" placeholder="Max" value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} />
        <select className="input" value={filters.ordering} onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}><option value="newest">Newest</option><option value="price_low">Price low</option><option value="price_high">Price high</option><option value="title">Title</option></select>
        <button className="btn-primary">Filter</button>
      </form>
      {loading ? <Loading /> : <ProductGrid products={products} />}
    </div>
  );
}
