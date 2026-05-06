'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';
import { ErrorMessage } from '@/components/ui/status';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const sync = useCartStore((s) => s.syncAfterLogin);
  async function submit(e: FormEvent) { e.preventDefault(); setError(''); try { await login(username, password); await sync(); router.push('/checkout'); } catch (err) { setError(err instanceof Error ? err.message : 'Login failed'); } }
  return <div className="container-shell grid place-items-center py-16"><form onSubmit={submit} className="card w-full max-w-md p-8"><h1 className="hero-title text-5xl font-black">Login</h1>{error && <div className="mt-4"><ErrorMessage message={error} /></div>}<input className="input mt-6" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} /><input className="input mt-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} /><button className="btn-primary mt-5 w-full">Login</button><p className="mt-4 text-sm">No account? <Link href="/register" className="font-black text-[var(--brand-primary)]">Register</Link></p></form></div>;
}
