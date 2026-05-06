'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, listFromResponse } from '@/lib/api';
import type { Category, Paginated, Product } from '@/lib/types';
import { mediaUrl } from '@/lib/media';
import { CategoryTree } from '@/components/category/category-tree';
import { ProductGrid } from '@/components/product/product-grid';
import { Loading } from '@/components/ui/status';
import { useSettings } from '@/components/layout/theme-provider';

export default function HomePage() {
  const settings = useSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([
      api<Paginated<Product> | Product[]>('/products/?featured=true&page_size=6'),
      api<Paginated<Category> | Category[]>('/categories/'),
    ]).then(([p, c]) => { setProducts(listFromResponse(p)); setCategories(listFromResponse(c)); }).finally(() => setLoading(false));
  }, []);
  return (
    <div className="container-shell py-10">
      <section className="card reveal relative overflow-hidden p-8 md:p-14">
        {settings.homepage_banner_image && <img src={mediaUrl(settings.homepage_banner_image)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />}
        <div className="relative max-w-3xl">
          <p className="font-black uppercase tracking-[.3em] text-[var(--brand-primary)]">Shop builder</p>
          <h1 className="hero-title mt-4 text-5xl font-black md:text-7xl">{settings.homepage_title}</h1>
          <p className="mt-6 max-w-xl text-lg text-[var(--muted)]">{settings.homepage_subtitle}</p>
          <Link href="/products" className="btn-primary mt-8 inline-block">Browse products</Link>
        </div>
      </section>
      {loading ? <div className="mt-8"><Loading /></div> : <>
        <section className="mt-12"><h2 className="mb-5 text-3xl font-black">Featured products</h2><ProductGrid products={products} /></section>
        <section className="mt-12"><h2 className="mb-5 text-3xl font-black">Shop by category</h2><CategoryTree categories={categories} /></section>
      </>}
    </div>
  );
}
