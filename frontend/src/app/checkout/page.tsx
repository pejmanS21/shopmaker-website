'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, listFromResponse } from '@/lib/api';
import { money } from '@/lib/format';
import type { Order, Paginated, PaymentMethod } from '@/lib/types';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { ErrorMessage, Loading } from '@/components/ui/status';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, tokens, loading: authLoading } = useAuthStore();
  const { backendCart, fetchBackend, applyCoupon } = useCartStore();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [coupon, setCoupon] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ payment_method: '', shipping_full_name: '', shipping_phone: '', shipping_address_line1: '', shipping_address_line2: '', shipping_city: '', shipping_state: '', shipping_postal_code: '', shipping_country: 'United States' });
  useEffect(() => { if (!authLoading && !user) router.push('/login'); if (user) { fetchBackend(); api<Paginated<PaymentMethod> | PaymentMethod[]>('/payment-methods/').then((data) => { const rows = listFromResponse(data); setMethods(rows); if (rows[0]) setForm((f) => ({ ...f, payment_method: String(rows[0].id) })); }); } }, [authLoading, user, router, fetchBackend]);
  if (!user || !tokens || !backendCart) return <div className="container-shell py-10"><Loading /></div>;
  async function submit(e: FormEvent) { e.preventDefault(); setError(''); try { const order = await api<Order>('/checkout/', { method: 'POST', token: tokens!.access, body: JSON.stringify({ ...form, payment_method: Number(form.payment_method) }) }); await api('/payments/mock/', { method: 'POST', token: tokens!.access, body: JSON.stringify({ order_id: order.id }) }); router.push(`/order-success?order=${order.id}`); } catch (err) { setError(err instanceof Error ? err.message : 'Checkout failed'); router.push('/order-failure'); } }
  return <div className="container-shell grid gap-8 py-10 lg:grid-cols-[1fr_360px]"><form onSubmit={submit} className="card p-8"><h1 className="hero-title text-5xl font-black">Checkout</h1>{error && <div className="mt-4"><ErrorMessage message={error} /></div>}<div className="mt-6 grid gap-3 md:grid-cols-2">{Object.keys(form).map((key) => key === 'payment_method' ? <select key={key} className="input" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>{methods.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select> : <input key={key} className="input" placeholder={key.replaceAll('_', ' ')} value={form[key as keyof typeof form]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}</div><button className="btn-primary mt-6">Place order and mock pay</button></form><aside className="card h-fit p-6"><h2 className="text-2xl font-black">Order total</h2><div className="mt-4 space-y-2">{backendCart.items.map((item) => <p key={item.id} className="flex justify-between text-sm"><span>{item.quantity} x {item.product.title}</span><b>{money(item.total)}</b></p>)}</div><div className="mt-5 flex gap-2"><input className="input" placeholder="Coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} /><button type="button" className="btn-secondary" onClick={() => applyCoupon(coupon)}>Apply</button></div><p className="mt-5 flex justify-between"><span>Discount</span><b>{money(backendCart.discount)}</b></p><p className="mt-2 flex justify-between text-xl"><span>Total</span><b>{money(backendCart.total)}</b></p></aside></div>;
}
