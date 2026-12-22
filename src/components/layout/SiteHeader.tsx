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
        className="flex min-h-11 items-center gap-2 px-3 text-sm font-medium hover:text-accent aria-[current=page]:text-accent"
      >
        <span className={pathname === item.href ? 'underline underline-offset-8' : undefined}>{item.label}</span>
        {item.href === '/saved/' && saved > 0 ? (
          <span className="rounded-sm bg-accent px-1.5 font-num text-xs font-bold tabular-nums text-white">
            {saved}
            <span className="sr-only">件のお気に入り</span>
          </span>
        ) : null}
      </Link>
    </li>
  ));

  return (
    <header
      className="border-b border-line bg-paper print:hidden"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpenOn(null);
          toggleRef.current?.focus();
        }
      }}
    >
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link href="/" className="flex min-h-11 items-center gap-2 font-serif text-lg font-bold">
          <BookOpen aria-hidden="true" className="size-5 text-accent" />
          暮らしの知恵帖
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
          className="-mr-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-sm font-medium hover:text-accent md:hidden"
        >
          {open ? <X aria-hidden="true" className="size-4" /> : <Menu aria-hidden="true" className="size-4" />}
          {open ? '閉じる' : '目次'}
        </button>
      </div>
      <nav
        id="mobile-menu"
        aria-label="モバイルメニュー"
        hidden={!open}
        className="border-t border-line bg-card md:hidden"
      >
        <ul className={`${container} py-2`}>{links}</ul>
      </nav>
    </header>
  );
}
