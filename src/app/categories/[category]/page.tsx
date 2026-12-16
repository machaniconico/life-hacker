import { SlidersHorizontal } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HackCard } from '@/components/hacks/HackCard';
import { buttonSecondary, container, textLink } from '@/components/ui';
import { assetPath } from '@/lib/asset-path';
import { sortHacks } from '@/lib/filter';
import { getHackSummaries } from '@/lib/hacks';
import { CATEGORIES, CATEGORY_IDS, isCategoryId } from '@/types/hack';

interface Props {
  params: Promise<{ category: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_IDS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  return isCategoryId(category)
    ? { title: CATEGORIES[category].label, description: CATEGORIES[category].description }
    : {};
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategoryId(category)) notFound();
  const hacks = sortHacks(
    getHackSummaries().filter((hack) => hack.category === category),
    'recommended',
  );

  const meta = CATEGORIES[category];
  // 現在の件数(3件か4件)で端数の列が空かないように列数を選ぶ
  const columns = hacks.length % 3 === 0 ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className={`${container} py-8 md:py-10`}>
      <header className="grid overflow-hidden rounded-sm bg-subsurface md:grid-cols-12">
        <div className="flex flex-col items-start justify-center gap-3 p-6 sm:p-8 md:col-span-5">
          <p aria-hidden="true" className="font-num text-5xl font-bold tabular-nums text-accent">
            {meta.indexLabel}
          </p>
          <h1 className="font-serif text-3xl font-bold">{meta.label}</h1>
          <p className="text-sm text-muted">
            <span className="font-num tabular-nums">{hacks.length}</span>件
          </p>
          <Link href={`/hacks/?category=${category}`} className={buttonSecondary}>
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            条件を指定して探す
          </Link>
        </div>
        {/* 広い画面では文字側の高さに合わせて写真を敷き詰める */}
        <div className="relative order-first aspect-[16/9] md:order-last md:col-span-7 md:aspect-auto md:min-h-[22rem] print:hidden">
          <Image src={assetPath(meta.image)} alt={meta.imageAlt} fill loading="eager" className="object-cover" />
        </div>
      </header>

      <ul className={`mt-8 grid gap-4 ${columns}`}>
        {hacks.map((hack) => (
          <li key={hack.slug}>
            <HackCard hack={hack} />
          </li>
        ))}
      </ul>

      <nav aria-label="ほかのカテゴリ" className="mt-12 border-t border-line pt-4">
        <ul className="flex flex-wrap gap-x-6">
          {CATEGORY_IDS.filter((id) => id !== category).map((id) => (
            <li key={id}>
              <Link href={`/categories/${id}/`} className={textLink}>
                {CATEGORIES[id].label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
