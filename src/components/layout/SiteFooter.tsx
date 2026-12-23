import Link from 'next/link';
import { container } from '@/components/ui';
import { CATEGORIES, CATEGORY_IDS } from '@/types/hack';

const link =
  'inline-flex min-h-11 items-center gap-2 text-sm font-medium text-footer-ink transition-colors duration-200 hover:text-white';

export function SiteFooter() {
  return (
    <footer className="on-dark mt-16 bg-footer text-footer-ink print:hidden">
      <div aria-hidden="true" className="spectrum h-1.5" />
      <div className={`${container} py-10`}>
        <nav aria-label="カテゴリ">
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-4">
            {CATEGORY_IDS.map((id) => (
              <li key={id} data-category={id}>
                <Link href={`/categories/${id}/`} className={link}>
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm bg-(--cat-line)" />
                  <span className="nav-underline">{CATEGORIES[id].label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="特集" className="mt-2">
          <Link href="/tsubo/" className={`${link} !text-gold-light`}>
            <span className="nav-underline">ツボ特集</span>
          </Link>
        </nav>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-footer-muted/30 pt-6">
          <p className="text-sm text-footer-muted">
            お気に入りや実践の記録は、このブラウザの中だけに保存されます。
          </p>
          <p className="font-serif text-xl font-bold">HACK NOTE</p>
        </div>
      </div>
    </footer>
  );
}
