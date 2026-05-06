'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/store/cart-store';
import { Loading } from '@/components/ui/status';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const add = useCartStore((s) => s.add);
  useEffect(() => { api<Product>(`/products/${slug}/`).then(setProduct); }, [slug]);
  if (!product) return <div className="container-shell py-10"><Loading /></div>;
  return (
    <div className="container-shell grid gap-8 py-10 lg:grid-cols-2">
      <div className="card overflow-hidden">{product.image ? <img src={mediaUrl(product.image)} alt={product.title} className="h-[32rem] w-full object-cover" /> : <div className="grid h-[32rem] place-items-center text-8xl">{product.title[0]}</div>}</div>
      <div className="card p-8"><p className="font-black uppercase tracking-[.3em] text-[var(--brand-primary)]">{product.sku}</p><h1 className="hero-title mt-3 text-5xl font-black">{product.title}</h1><p className="mt-4 text-3xl font-black">{money(product.current_price)}</p><p className="mt-6 whitespace-pre-line text-[var(--muted)]">{product.description}</p><div className="mt-8 flex gap-3"><input type="number" min={1} max={product.stock} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input w-28" /><button className="btn-primary" onClick={() => add(product, qty)}>Add to cart</button></div></div>
    </div>
  );
}
