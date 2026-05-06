'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Cart, Product } from '@/lib/types';
import { useAuthStore } from './auth-store';

const LOCAL_CART_KEY = 'shopmaker.local_cart';
export type LocalCartItem = { product: Product; quantity: number };

type CartState = {
  localItems: LocalCartItem[];
  backendCart: Cart | null;
  loading: boolean;
  hydrateLocal: () => void;
  add: (product: Product, quantity?: number) => Promise<void>;
  update: (idOrProductId: number, quantity: number) => Promise<void>;
  remove: (idOrProductId: number) => Promise<void>;
  clear: () => Promise<void>;
  fetchBackend: () => Promise<void>;
  syncAfterLogin: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
};

function saveLocal(items: LocalCartItem[]) {
  if (typeof window !== 'undefined') localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
}

export const useCartStore = create<CartState>((set, get) => ({
  localItems: [],
  backendCart: null,
  loading: false,
  hydrateLocal() {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    set({ localItems: raw ? JSON.parse(raw) : [] });
  },
  async add(product, quantity = 1) {
    const token = useAuthStore.getState().tokens?.access;
    if (token) {
      const cart = await api<Cart>('/cart/items/', { method: 'POST', token, body: JSON.stringify({ product_id: product.id, quantity }) });
      set({ backendCart: cart });
      return;
    }
    const items = [...get().localItems];
    const idx = items.findIndex((item) => item.product.id === product.id);
    if (idx >= 0) items[idx] = { ...items[idx], quantity: Math.min(items[idx].quantity + quantity, product.stock) };
    else items.push({ product, quantity: Math.min(quantity, product.stock) });
    saveLocal(items);
    set({ localItems: items });
  },
  async update(idOrProductId, quantity) {
    const token = useAuthStore.getState().tokens?.access;
    if (token) {
      const cart = await api<Cart>(`/cart/items/${idOrProductId}/`, { method: 'PATCH', token, body: JSON.stringify({ quantity }) });
      set({ backendCart: cart });
      return;
    }
    const items = get().localItems.map((item) => (item.product.id === idOrProductId ? { ...item, quantity } : item)).filter((item) => item.quantity > 0);
    saveLocal(items);
    set({ localItems: items });
  },
  async remove(idOrProductId) {
    const token = useAuthStore.getState().tokens?.access;
    if (token) {
      const cart = await api<Cart>(`/cart/items/${idOrProductId}/`, { method: 'DELETE', token });
      set({ backendCart: cart });
      return;
    }
    const items = get().localItems.filter((item) => item.product.id !== idOrProductId);
    saveLocal(items);
    set({ localItems: items });
  },
  async clear() {
    const token = useAuthStore.getState().tokens?.access;
    if (token) {
      const cart = await api<Cart>('/cart/clear/', { method: 'POST', token });
      set({ backendCart: cart });
    }
    saveLocal([]);
    set({ localItems: [] });
  },
  async fetchBackend() {
    const token = useAuthStore.getState().tokens?.access;
    if (!token) return;
    set({ loading: true });
    try {
      const backendCart = await api<Cart>('/cart/', { token });
      set({ backendCart });
    } finally {
      set({ loading: false });
    }
  },
  async syncAfterLogin() {
    const token = useAuthStore.getState().tokens?.access;
    if (!token) return;
    const items = get().localItems.map((item) => ({ product_id: item.product.id, quantity: item.quantity }));
    if (items.length) await api<Cart>('/cart/sync/', { method: 'POST', token, body: JSON.stringify({ items }) });
    saveLocal([]);
    set({ localItems: [] });
    await get().fetchBackend();
  },
  async applyCoupon(code) {
    const token = useAuthStore.getState().tokens?.access;
    if (!token) throw new Error('Please login to apply coupons.');
    const backendCart = await api<Cart>('/cart/apply-coupon/', { method: 'POST', token, body: JSON.stringify({ code }) });
    set({ backendCart });
  },
}));

export function localTotals(items: LocalCartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.current_price) * item.quantity, 0);
  return { subtotal, discount: 0, total: subtotal };
}
