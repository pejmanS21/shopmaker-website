'use client';

import Link from 'next/link';
import { mediaUrl } from '@/lib/media';
import { money } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cart-store';

export function ProductCard({ product }: { product: Product }) {
  const add = useCartStore((s) => s.add);
  return (
    <article className="card group overflow-hidden">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="h-56 bg-gradient-to-br from-emerald-50 to-amber-100">
          {product.image ? <img src={mediaUrl(product.image)} alt={product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-5xl">{product.title.slice(0, 1)}</div>}
        </div>
        <div className="p-5">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[var(--brand-primary)]">{product.category_detail?.name ?? 'Product'}</p>
          <h3 className="mt-2 text-xl font-black">{product.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{product.short_description || product.description}</p>
        </div>
      </Link>
      <div className="flex items-center justify-between px-5 pb-5">
        <div className="font-black">{money(product.current_price)}</div>
        <button disabled={!product.is_available} onClick={() => add(product, 1)} className="btn-primary disabled:opacity-50">Add</button>
      </div>
    </article>
  );
}
