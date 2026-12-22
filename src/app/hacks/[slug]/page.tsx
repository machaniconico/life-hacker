import { ChevronRight, TriangleAlert, Wrench } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleActions } from '@/components/hacks/ArticleActions';
import { HackMeta } from '@/components/hacks/HackMeta';
import { HackRow } from '@/components/hacks/HackRow';
import { StepChecklist } from '@/components/hacks/StepChecklist';
import { MotionReveal } from '@/components/MotionReveal';
import { container, textLink } from '@/components/ui';
import { assetPath } from '@/lib/asset-path';
import { getAllHacks, getHackBySlug, getRelatedHacks } from '@/lib/hacks';
import { CATEGORIES } from '@/types/hack';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllHacks().map((hack) => ({ slug: hack.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hack = getHackBySlug((await params).slug);
  return hack ? { title: hack.title, description: hack.summary } : {};
}

export default async function HackPage({ params }: Props) {
  const hack = getHackBySlug((await params).slug);
  if (!hack) notFound();
  const category = CATEGORIES[hack.category];
  const related = getRelatedHacks(hack.slug);
  const crumbs = [
    { href: '/', label: 'トップ' },
    { href: '/hacks/', label: '辞典一覧' },
    { href: `/categories/${hack.category}/`, label: category.label },
  ];

  return (
    <div className={`${container} py-6 print:py-0`}>
      <article data-category={hack.category} className="mx-auto max-w-[42rem]">
        <nav aria-label="パンくず" className="print:hidden">
          <ol className="flex flex-wrap items-center gap-x-1 text-sm">
            {crumbs.map((crumb) => (
              <li key={crumb.href} className="flex items-center gap-1">
                <Link href={crumb.href} className={textLink}>
                  {crumb.label}
                </Link>
                <ChevronRight aria-hidden="true" className="size-4 text-muted" />
              </li>
            ))}
            <li aria-current="page" className="text-muted">
              {hack.title}
            </li>
          </ol>
        </nav>

        <header className="mt-4 rounded-sm border border-t-[0.5rem] border-(--cat-line) border-t-(--cat) bg-(--cat-tint) p-5 sm:p-7 print:border-0 print:p-0">
          <h1 className="font-serif text-3xl font-bold leading-snug sm:text-4xl">{hack.title}</h1>
          <div className="mt-4">
            <HackMeta hack={hack} />
          </div>
          <ul aria-label="タグ" className="flex flex-wrap gap-x-4 print:hidden">
            {hack.tags.map((tag) => (
              <li key={tag}>
                <Link href={`/hacks/?tag=${encodeURIComponent(tag)}`} className={`${textLink} !text-(--cat)`}>
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3">
            <ArticleActions slug={hack.slug} title={hack.title} />
          </div>
        </header>

        <Image
          src={assetPath(category.image)}
          alt={category.imageAlt}
          width={1152}
          height={864}
          loading="eager"
          className="mt-6 aspect-[16/7] h-auto w-full rounded-sm border-b-[0.375rem] border-(--cat) object-cover shadow-lift print:hidden"
        />

        <section aria-labelledby="tools-heading" className="print-section print-flat mt-8 rounded-sm border border-(--cat-line) bg-(--cat-tint) p-5">
          <h2 id="tools-heading" className="flex items-center gap-2 font-serif text-xl font-semibold">
            <span className="grid size-9 place-items-center rounded-sm bg-(--cat) text-white print:size-auto">
              <Wrench aria-hidden="true" className="size-5" />
            </span>
            必要な道具
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {hack.tools.map((tool) => (
              <li key={tool} className="rounded-sm border border-l-4 border-(--cat-line) border-l-(--cat) bg-card px-3 py-1 text-sm font-medium">
                {tool}
              </li>
            ))}
          </ul>
        </section>

        {/* 安全に関わる注意は作業を始める前に読めるよう、手順の前に置く */}
        <aside
          aria-labelledby="caution-heading"
          className="print-caution print-section mt-6 rounded-sm border border-l-[0.5rem] border-caution bg-caution-tint p-5"
        >
          <h2 id="caution-heading" className="flex items-center gap-2 text-lg font-bold text-caution">
            <TriangleAlert aria-hidden="true" className="size-5" />
            注意点
          </h2>
          <p className="mt-2 leading-relaxed">{hack.caution}</p>
        </aside>

        <div className="print-section mt-10">
          <StepChecklist slug={hack.slug} steps={hack.steps} />
        </div>

        {/* rehype-sanitize を通したビルド時生成の HTML */}
        <div className="article-body print-section mt-10" dangerouslySetInnerHTML={{ __html: hack.html }} />
      </article>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-heading"
          className="mx-auto mt-14 max-w-[42rem] border-t border-line pt-8 print:hidden"
        >
          <h2 id="related-heading" className="section-title font-serif text-2xl font-semibold">
            関連する知恵
          </h2>
          <MotionReveal as="ul" className="mt-4 grid gap-3">
            {related.map((item) => (
              <HackRow key={item.slug} hack={item} />
            ))}
          </MotionReveal>
        </section>
      ) : null}
    </div>
  );
}
