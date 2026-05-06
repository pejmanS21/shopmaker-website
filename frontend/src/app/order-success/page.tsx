import Link from 'next/link';

export default function OrderSuccessPage() {
  return <div className="container-shell grid place-items-center py-20"><div className="card max-w-xl p-10 text-center"><h1 className="hero-title text-5xl font-black">Payment successful</h1><p className="mt-4 text-[var(--muted)]">Your mock payment was approved and stock has been deducted.</p><Link className="btn-primary mt-6 inline-block" href="/orders">View orders</Link></div></div>;
}
