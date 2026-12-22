import { SlidersHorizontal } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HackCard } from '@/components/hacks/HackCard';
import { MotionReveal } from '@/components/MotionReveal';
import { buttonSecondary, container } from '@/components/ui';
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
    <div data-category={category} className={`${container} py-8 md:py-10`}>
      <header className="enter-stagger grid overflow-hidden rounded-sm shadow-lift md:grid-cols-12 print:shadow-none">
        <div className="on-dark flex flex-col items-start justify-center gap-3 bg-(--cat) p-6 text-white sm:p-8 md:col-span-5">
          <p aria-hidden="true" className="font-num text-8xl font-bold leading-none tabular-nums lg:text-9xl">
            {meta.indexLabel}
          </p>
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">{meta.label}</h1>
          <p className="border-t border-white/50 pt-2 text-sm">
            <span className="font-num text-2xl font-bold tabular-nums">{hacks.length}</span>件
          </p>
          <Link href={`/hacks/?category=${category}`} className={`${buttonSecondary} !border-white`}>
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            条件を指定して探す
          </Link>
        </div>
        {/* 広い画面では文字側の高さに合わせて写真を敷き詰める */}
        <div className="relative order-first aspect-[16/9] md:order-last md:col-span-7 md:aspect-auto md:min-h-[22rem] print:hidden">
          <Image src={assetPath(meta.image)} alt={meta.imageAlt} fill loading="eager" className="object-cover" />
        </div>
      </header>

      <MotionReveal as="ul" className={`mt-8 grid gap-4 ${columns}`}>
        {hacks.map((hack) => (
          <li key={hack.slug}>
            <HackCard hack={hack} />
          </li>
        ))}
      </MotionReveal>

      <nav aria-label="ほかのカテゴリ" className="mt-12 border-t border-line pt-6">
        <ul className="flex flex-wrap gap-2">
          {CATEGORY_IDS.filter((id) => id !== category).map((id) => (
            <li key={id} data-category={id}>
              <Link
                href={`/categories/${id}/`}
                className="inline-flex min-h-11 items-center rounded-sm border border-l-[0.375rem] border-(--cat-line) border-l-(--cat) bg-(--cat-tint) px-3 text-sm font-bold text-(--cat) transition-[translate,border-color] duration-200 ease-magazine hover:-translate-y-0.5 hover:border-(--cat) motion-reduce:hover:translate-y-0"
              >
                {CATEGORIES[id].label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
