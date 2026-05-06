'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useAuthStore } from '@/store/auth-store';
import { Loading } from '@/components/ui/status';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { tokens } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  useEffect(() => { if (tokens) api<Order>(`/orders/${id}/`, { token: tokens.access }).then(setOrder); }, [tokens, id]);
  if (!order) return <div className="container-shell py-10"><Loading /></div>;
  return <div className="container-shell py-10"><div className="card p-8"><h1 className="hero-title text-5xl font-black">Order #{order.id}</h1><p className="mt-2 font-black uppercase text-[var(--brand-primary)]">{order.status}</p><div className="mt-8 space-y-3">{order.items.map((item) => <p key={item.id} className="flex justify-between"><span>{item.quantity} x {item.product_title}</span><b>{money(item.total)}</b></p>)}</div><p className="mt-6 flex justify-between text-xl"><span>Total</span><b>{money(order.total)}</b></p></div></div>;
}
