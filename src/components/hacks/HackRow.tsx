import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { HackMeta } from '@/components/hacks/HackMeta';
import type { HackSummary } from '@/types/hack';

export function HackRow({
  hack,
  note,
  headingLevel = 3,
}: {
  hack: HackSummary;
  note?: React.ReactNode;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <li data-category={hack.category}>
      <Link
        href={`/hacks/${hack.slug}/`}
        className="card-lift card-sheen group flex items-center gap-4 rounded-sm border border-l-[0.375rem] border-(--cat-line) border-l-(--cat) bg-card p-4"
      >
        <div className="min-w-0 flex-1">
          <Heading className="font-serif text-lg font-semibold leading-snug group-hover:text-(--cat)">
            {hack.title}
          </Heading>
          <div className="mt-1">
            <HackMeta hack={hack} />
          </div>
          {note ? <p className="mt-1 text-sm text-ink">{note}</p> : null}
        </div>
        <ArrowRight
          aria-hidden="true"
          className="size-4 shrink-0 text-(--cat) transition-[translate] duration-200 ease-magazine group-hover:translate-x-1"
        />
      </Link>
    </li>
  );
}
