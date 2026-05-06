'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { Loading } from '@/components/ui/status';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();
  if (loading) return <Loading />;
  if (!user?.is_staff) return <div className="card p-8"><h1 className="text-2xl font-black">Admin access required</h1><Link href="/login" className="btn-primary mt-4 inline-block">Login as admin</Link></div>;
  return <>{children}</>;
}
