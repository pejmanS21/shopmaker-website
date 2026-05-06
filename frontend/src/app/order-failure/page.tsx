import Link from 'next/link';

export default function OrderFailurePage() {
  return <div className="container-shell grid place-items-center py-20"><div className="card max-w-xl p-10 text-center"><h1 className="hero-title text-5xl font-black">Payment failed</h1><p className="mt-4 text-[var(--muted)]">The order was not paid. Check stock or retry checkout.</p><Link className="btn-primary mt-6 inline-block" href="/checkout">Retry checkout</Link></div></div>;
}
