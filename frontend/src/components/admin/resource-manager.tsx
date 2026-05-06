'use client';

import { FormEvent, useEffect, useState } from 'react';
import { api, listFromResponse } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { ErrorMessage, Loading } from '@/components/ui/status';

type Field = { name: string; label: string; type?: string; required?: boolean };

type Props = { title: string; endpoint: string; fields: Field[]; idField?: string };

export function ResourceManager({ title, endpoint, fields, idField = 'id' }: Props) {
  const token = useAuthStore((s) => s.tokens?.access);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => token && api<unknown>(endpoint, { token }).then((data) => setRows(listFromResponse(data as never) as Record<string, unknown>[])).finally(() => setLoading(false));
  useEffect(() => { load(); }, [token]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError('');
    const form = new FormData(e.currentTarget);
    const hasFile = fields.some((f) => f.type === 'file');
    let body: BodyInit;
    let formData = false;
    if (hasFile) {
      const payload = new FormData();
      fields.forEach((field) => {
        if (field.type === 'checkbox') payload.set(field.name, String(form.has(field.name)));
        else if (field.type === 'file') {
          const file = form.get(field.name);
          if (file instanceof File && file.size > 0) payload.set(field.name, file);
        } else {
          const value = form.get(field.name);
          if (value !== null && value !== '') payload.set(field.name, value);
        }
      });
      body = payload;
      formData = true;
    } else {
      const payload = Object.fromEntries(form.entries()) as Record<string, FormDataEntryValue | boolean>;
      fields.filter((field) => field.type === 'checkbox').forEach((field) => { payload[field.name] = form.has(field.name); });
      body = JSON.stringify(payload);
    }
    const pk = editing?.[idField];
    try { await api(`${endpoint}${pk ? `${pk}/` : ''}`, { method: pk ? 'PATCH' : 'POST', token, body, formData }); e.currentTarget.reset(); setEditing(null); load(); } catch (err) { setError(err instanceof Error ? err.message : 'Save failed'); }
  }
  async function remove(row: Record<string, unknown>) { if (!confirm('Delete this item?')) return; await api(`${endpoint}${row[idField]}/`, { method: 'DELETE', token }); load(); }
  if (loading) return <Loading />;
  return <div className="grid gap-6 lg:grid-cols-[420px_1fr]"><form onSubmit={submit} className="card h-fit p-6"><h2 className="text-2xl font-black">{editing ? `Edit ${title}` : `New ${title}`}</h2>{error && <div className="mt-4"><ErrorMessage message={error} /></div>}<div className="mt-5 space-y-3">{fields.map((field) => <label key={field.name} className="block text-sm font-bold">{field.label}<input name={field.name} type={field.type ?? 'text'} required={field.required} defaultChecked={field.type === 'checkbox' ? Boolean(editing?.[field.name]) : undefined} defaultValue={field.type === 'file' || field.type === 'checkbox' ? undefined : String(editing?.[field.name] ?? '')} className="input mt-1" /></label>)}</div><button className="btn-primary mt-5">Save</button>{editing && <button type="button" className="ml-2 font-bold" onClick={() => setEditing(null)}>Cancel</button>}</form><div className="card overflow-auto p-4"><table className="w-full min-w-[700px] text-left text-sm"><thead><tr>{['id', ...fields.slice(0, 5).map((f) => f.name), 'actions'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={String(row[idField])} className="border-t border-black/10"><td className="p-3 font-black">{String(row[idField])}</td>{fields.slice(0, 5).map((f) => <td key={f.name} className="p-3">{String(row[f.name] ?? '')}</td>)}<td className="space-x-3 p-3"><button className="font-black text-[var(--brand-primary)]" onClick={() => setEditing(row)}>Edit</button><button className="font-black text-red-600" onClick={() => remove(row)}>Delete</button></td></tr>)}</tbody></table></div></div>;
}
