import Link from 'next/link';
import { AdminGuard } from '@/components/admin/admin-guard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const links = [['/admin', 'Overview'], ['/admin/categories', 'Categories'], ['/admin/products', 'Products'], ['/admin/coupons', 'Coupons'], ['/admin/orders', 'Orders'], ['/admin/payment-methods', 'Payments'], ['/admin/settings', 'Settings']];
  return <div className="container-shell py-10"><AdminGuard><div className="mb-8 flex flex-wrap gap-3">{links.map(([href, label]) => <Link key={href} href={href} className="rounded-full bg-white/80 px-4 py-2 text-sm font-black shadow-sm">{label}</Link>)}</div>{children}</AdminGuard></div>;
}
