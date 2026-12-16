'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Duration } from '@/components/hacks/HackMeta';
import { BookmarkToggle, CompletedToggle } from '@/components/hacks/ProgressToggles';
import { assetPath } from '@/lib/asset-path';
import { CATEGORIES, DIFFICULTY_LABELS, type HackSummary } from '@/types/hack';

export function HackCard({ hack, headingLevel = 2 }: { hack: HackSummary; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const category = CATEGORIES[hack.category];
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-line bg-card transition-colors duration-200 hover:border-accent">
      <div className="overflow-hidden print:hidden">
        <Image
          src={assetPath(category.image)}
          alt=""
          width={1152}
          height={864}
          className="aspect-[16/9] h-auto w-full object-cover transition-[scale] duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <p className="flex items-center gap-2 border-y border-line bg-subsurface px-5 py-2 text-sm font-medium text-accent">
        <CategoryIcon category={hack.category} className="size-4 shrink-0" />
        {category.label}
        <span aria-hidden="true" className="ml-auto font-num font-bold tabular-nums">
          {category.indexLabel}
        </span>
      </p>
      <div className="flex flex-1 flex-col p-5">
        <Heading className="text-balance font-serif text-xl font-semibold leading-snug [word-break:auto-phrase]">
          {/* after で カード全体をリンク領域にする */}
          <Link href={`/hacks/${hack.slug}/`} className="after:absolute after:inset-0">
            {hack.title}
          </Link>
        </Heading>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted [word-break:auto-phrase]">{hack.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <p className="flex gap-3 text-sm text-muted">
            <Duration minutes={hack.durationMinutes} />
            <span>{DIFFICULTY_LABELS[hack.difficulty]}</span>
          </p>
          <div className="relative z-10 flex gap-2">
            <BookmarkToggle slug={hack.slug} title={hack.title} compact />
            <CompletedToggle slug={hack.slug} title={hack.title} compact />
          </div>
        </div>
      </div>
    </article>
  );
}
