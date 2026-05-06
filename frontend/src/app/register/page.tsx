'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { ErrorMessage } from '@/components/ui/status';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '', password: '', password_confirm: '' });
  const [error, setError] = useState('');
  const register = useAuthStore((s) => s.register);
  const router = useRouter();
  async function submit(e: FormEvent) { e.preventDefault(); setError(''); try { await register(form); router.push('/login'); } catch (err) { setError(err instanceof Error ? err.message : 'Registration failed'); } }
  return <div className="container-shell grid place-items-center py-16"><form onSubmit={submit} className="card w-full max-w-lg p-8"><h1 className="hero-title text-5xl font-black">Register</h1>{error && <div className="mt-4"><ErrorMessage message={error} /></div>}<div className="mt-6 grid gap-3 md:grid-cols-2">{Object.keys(form).map((key) => <input key={key} className="input" type={key.includes('password') ? 'password' : 'text'} placeholder={key.replace('_', ' ')} value={form[key as keyof typeof form]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}</div><button className="btn-primary mt-5 w-full">Create account</button></form></div>;
}
