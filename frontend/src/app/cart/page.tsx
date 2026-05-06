'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { money } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import { localTotals, useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';

export default function CartPage() {
  const { user } = useAuthStore();
  const { localItems, backendCart, hydrateLocal, fetchBackend, update, remove } = useCartStore();
  useEffect(() => { hydrateLocal(); if (user) fetchBackend(); }, [user, hydrateLocal, fetchBackend]);
  const items = user ? backendCart?.items ?? [] : localItems.map((item) => ({ id: item.product.id, product: item.product, quantity: item.quantity, total: String(Number(item.product.current_price) * item.quantity), unit_price: item.product.current_price }));
  const totals = user && backendCart ? { subtotal: Number(backendCart.subtotal), discount: Number(backendCart.discount), total: Number(backendCart.total) } : localTotals(localItems);
  return (
    <div className="container-shell py-10"><h1 className="hero-title text-5xl font-black">Cart</h1><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">{items.map((item) => <div key={item.id} className="card flex gap-4 p-4"><img src={mediaUrl(item.product.image) || ''} alt="" className="h-24 w-24 rounded-2xl object-cover bg-black/5" /><div className="flex-1"><h2 className="font-black">{item.product.title}</h2><p>{money(item.unit_price)}</p><input className="input mt-3 w-24" type="number" min={1} value={item.quantity} onChange={(e) => update(item.id, Number(e.target.value))} /></div><button onClick={() => remove(item.id)} className="font-black text-red-600">Remove</button></div>)}</div>
      <aside className="card h-fit p-6"><h2 className="text-2xl font-black">Summary</h2><p className="mt-4 flex justify-between"><span>Subtotal</span><b>{money(totals.subtotal)}</b></p><p className="mt-2 flex justify-between"><span>Discount</span><b>{money(totals.discount)}</b></p><p className="mt-4 flex justify-between text-xl"><span>Total</span><b>{money(totals.total)}</b></p><Link className="btn-primary mt-6 block text-center" href="/checkout">Checkout</Link></aside>
    </div></div>
  );
}
