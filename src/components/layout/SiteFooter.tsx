import Link from 'next/link';
import { container, textLink } from '@/components/ui';
import { CATEGORIES, CATEGORY_IDS } from '@/types/hack';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-subsurface print:hidden">
      <div className={`${container} py-8`}>
        <nav aria-label="カテゴリ">
          <ul className="flex flex-wrap gap-x-6">
            {CATEGORY_IDS.map((id) => (
              <li key={id}>
                <Link href={`/categories/${id}/`} className={textLink}>
                  {CATEGORIES[id].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="特集">
          <Link href="/tsubo/" className={textLink}>ツボ特集</Link>
        </nav>
        <p className="mt-4 text-sm text-muted">
          お気に入りや実践の記録は、このブラウザの中だけに保存されます。
        </p>
        <p className="mt-2 font-serif font-semibold">暮らしの知恵帖</p>
      </div>
    </footer>
  );
}
