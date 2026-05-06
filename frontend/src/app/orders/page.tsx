'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, listFromResponse } from '@/lib/api';
import { dateShort, money } from '@/lib/format';
import type { Order, Paginated } from '@/lib/types';
import { useAuthStore } from '@/store/auth-store';
import { Loading } from '@/components/ui/status';

export default function OrdersPage() {
  const { tokens } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { if (tokens) api<Paginated<Order> | Order[]>('/orders/', { token: tokens.access }).then((data) => setOrders(listFromResponse(data))); }, [tokens]);
  if (!tokens) return <div className="container-shell py-10"><Loading /></div>;
  return <div className="container-shell py-10"><h1 className="hero-title text-5xl font-black">Orders</h1><div className="mt-8 space-y-4">{orders.map((order) => <Link href={`/orders/${order.id}`} key={order.id} className="card flex items-center justify-between p-5"><div><b>Order #{order.id}</b><p className="text-sm text-[var(--muted)]">{dateShort(order.created_at)} · {order.status}</p></div><b>{money(order.total)}</b></Link>)}</div></div>;
}
