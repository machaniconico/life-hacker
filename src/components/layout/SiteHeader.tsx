'use client';

import { BookOpen, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { useUserProgress } from '@/components/UserProgressProvider';
import { container } from '@/components/ui';

const NAV = [
  { href: '/hacks/', label: '辞典一覧' },
  { href: '/#categories', label: 'カテゴリ' },
  { href: '/tsubo/', label: 'ツボ特集' },
  { href: '/saved/', label: 'マイ手帖' },
];

export function SiteHeader({ slugs }: { slugs: string[] }) {
  const pathname = usePathname();
  // 開いたページの pathname を持つことで、遷移すると自動で閉じる
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { state } = useUserProgress();
  const saved = state.bookmarks.filter((slug) => slugs.includes(slug)).length;

  const links = NAV.map((item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        onClick={() => setOpenOn(null)}
        aria-current={pathname === item.href ? 'page' : undefined}
        className="flex min-h-11 items-center gap-2 px-3 text-sm font-medium transition-colors duration-200 hover:text-accent aria-[current=page]:font-bold aria-[current=page]:text-accent"
      >
        <span className="nav-underline" data-current={pathname === item.href ? '' : undefined}>
          {item.label}
        </span>
        {item.href === '/saved/' && saved > 0 ? (
          <span className="rounded-sm bg-shu-deep px-1.5 font-num text-xs font-bold tabular-nums text-white">
            {saved}
            <span className="sr-only">件のお気に入り</span>
          </span>
        ) : null}
      </Link>
    </li>
  ));

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-paper/90 shadow-[0_10px_24px_-20px_rgb(31_36_33/0.6)] backdrop-blur-md print:hidden"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpenOn(null);
          toggleRef.current?.focus();
        }
      }}
    >
      <div aria-hidden="true" className="spectrum h-1" />
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link href="/" className="group flex min-h-11 items-center gap-3 font-serif text-lg font-bold">
          <span className="relative grid size-9 place-items-center rounded-sm bg-accent text-white transition-[rotate] duration-300 ease-magazine group-hover:-rotate-6">
            <BookOpen aria-hidden="true" className="size-5" />
            <span aria-hidden="true" className="absolute -right-1 -top-1 size-2.5 rounded-sm bg-shu" />
            <span aria-hidden="true" className="absolute -bottom-1 -left-1 size-2 rounded-sm bg-gold" />
          </span>
          HACK NOTE
        </Link>
        <nav aria-label="主要メニュー" className="hidden md:block">
          <ul className="flex gap-2">{links}</ul>
        </nav>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? '目次を閉じる' : '目次を開く'}
          onClick={() => setOpenOn(open ? null : pathname)}
          className="-mr-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-sm font-medium transition-[color,scale] duration-200 hover:text-accent active:scale-[0.98] md:hidden"
        >
          {open ? <X aria-hidden="true" className="size-4" /> : <Menu aria-hidden="true" className="size-4" />}
          {open ? '閉じる' : '目次'}
        </button>
      </div>
      <nav
        id="mobile-menu"
        aria-label="モバイルメニュー"
        hidden={!open}
        className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-card md:hidden"
      >
        <ul className={`${container} py-2`}>{links}</ul>
      </nav>
    </header>
  );
}
