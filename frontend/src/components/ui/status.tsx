export function Loading({ label = 'Loading...' }: { label?: string }) {
  return <div className="card p-6 text-sm font-bold text-[var(--muted)]">{label}</div>;
}

export function ErrorMessage({ message }: { message: string }) {
  return <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{message}</div>;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return <div className="card p-10 text-center"><h2 className="text-2xl font-black">{title}</h2><p className="mt-2 text-[var(--muted)]">{body}</p></div>;
}
