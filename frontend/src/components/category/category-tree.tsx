import Link from 'next/link';
import type { Category } from '@/lib/types';

export function CategoryTree({ categories }: { categories: Category[] }) {
  return <div className="grid gap-4 md:grid-cols-3">{categories.map((cat) => <CategoryNode key={cat.id} category={cat} />)}</div>;
}

function CategoryNode({ category }: { category: Category }) {
  return (
    <div className="card p-5">
      <Link href={`/categories/${category.slug}`} className="text-lg font-black">{category.name}</Link>
      {category.description && <p className="mt-2 text-sm text-[var(--muted)]">{category.description}</p>}
      {!!category.children?.length && <div className="mt-4 flex flex-wrap gap-2">{category.children.map((child) => <Link key={child.id} href={`/categories/${child.slug}`} className="rounded-full bg-black/5 px-3 py-1 text-xs font-bold">{child.name}</Link>)}</div>}
    </div>
  );
}
