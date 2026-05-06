'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, listFromResponse } from '@/lib/api';
import type { Category, Paginated, Product } from '@/lib/types';
import { ProductGrid } from '@/components/product/product-grid';
import { Loading } from '@/components/ui/status';

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { api<Category>(`/categories/${slug}/`).then(setCategory); api<Paginated<Product> | Product[]>(`/products/?category=${slug}`).then((data) => setProducts(listFromResponse(data))); }, [slug]);
  if (!category) return <div className="container-shell py-10"><Loading /></div>;
  return <div className="container-shell py-10"><p className="font-black uppercase tracking-[.3em] text-[var(--brand-primary)]">Category</p><h1 className="hero-title text-5xl font-black">{category.name}</h1><p className="mt-3 max-w-2xl text-[var(--muted)]">{category.description}</p><div className="mt-8"><ProductGrid products={products} /></div></div>;
}
