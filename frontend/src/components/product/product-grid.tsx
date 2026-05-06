import type { Product } from '@/lib/types';
import { ProductCard } from './product-card';
import { EmptyState } from '@/components/ui/status';

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <EmptyState title="No products found" body="Try another search or filter." />;
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
