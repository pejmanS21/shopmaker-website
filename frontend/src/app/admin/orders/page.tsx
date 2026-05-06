'use client';

import { useEffect, useState } from 'react';
import { api, listFromResponse } from '@/lib/api';
import { money } from '@/lib/format';
import type { Order, Paginated } from '@/lib/types';
import { useAuthStore } from '@/store/auth-store';

export default function AdminOrdersPage() {
  const token = useAuthStore((s) => s.tokens?.access);
  const [orders, setOrders] = useState<Order[]>([]);
  const load = () => token && api<Paginated<Order> | Order[]>('/admin/orders/', { token }).then((data) => setOrders(listFromResponse(data)));
  useEffect(() => { load(); }, [token]);
  async function update(id: number, status: string) { await api(`/admin/orders/${id}/`, { method: 'PATCH', token, body: JSON.stringify({ status }) }); load(); }
  return <div className="card overflow-auto p-4"><h1 className="hero-title mb-5 text-5xl font-black">Orders</h1><table className="w-full min-w-[760px] text-left"><thead><tr>{['ID','Customer','Total','Status','Action'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{orders.map((order) => <tr key={order.id} className="border-t border-black/10"><td className="p-3 font-black">#{order.id}</td><td className="p-3">{order.shipping_full_name}</td><td className="p-3">{money(order.total)}</td><td className="p-3">{order.status}</td><td className="p-3"><select className="input" value={order.status} onChange={(e) => update(order.id, e.target.value)}>{['pending','paid','failed','cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>;
}
