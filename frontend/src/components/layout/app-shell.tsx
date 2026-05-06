'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { mediaUrl } from '@/lib/media';
import { useSettings } from './theme-provider';

export function AppShell({ children }: { children: React.ReactNode }) {
  const settings = useSettings();
  const { user, init, logout, loading } = useAuthStore();
  const { hydrateLocal, fetchBackend, backendCart, localItems } = useCartStore();

  useEffect(() => { hydrateLocal(); init(); }, [hydrateLocal, init]);
  useEffect(() => { if (user) fetchBackend(); }, [user, fetchBackend]);

  const count = user ? backendCart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0 : localItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-[rgba(251,247,239,.78)] backdrop-blur-xl">
        <nav className="container-shell flex items-center justify-between py-4">
          <Link href="/" className="flex items-center gap-3 font-black tracking-tight">
            {settings.logo ? <img src={mediaUrl(settings.logo)} alt={settings.site_name} className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--brand-primary)] text-white">S</span>}
            <span>{settings.site_name}</span>
          </Link>
          <div className="hidden items-center gap-5 text-sm font-bold md:flex">
            <Link href="/products">Products</Link>
            <Link href="/cart">Cart ({count})</Link>
            {user && <Link href="/orders">Orders</Link>}
            {user?.is_staff && <Link href="/admin">Admin</Link>}
          </div>
          <div className="flex items-center gap-3 text-sm font-bold">
            {!loading && user ? <button onClick={logout} className="btn-secondary">Logout</button> : <Link href="/login" className="btn-primary">Login</Link>}
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="container-shell py-10 text-sm text-[var(--muted)]">{settings.footer_text}</footer>
    </div>
  );
}
