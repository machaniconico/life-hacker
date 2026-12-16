'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonSecondary, container } from '@/components/ui';
import { summarizeProgress } from '@/lib/progress-summary';
import type { HackSummary } from '@/types/hack';

export function NotebookSummary({ hacks }: { hacks: HackSummary[] }) {
  const { state, hydrated } = useUserProgress();
  const summary = summarizeProgress(hacks, state);
  const stats = [
    { label: 'お気に入り', value: summary.bookmarked.length },
    { label: '実践済み', value: summary.completed.length },
    { label: '手順の途中', value: summary.inProgress.length },
  ];

  return (
    <section aria-labelledby="notebook-heading" className="-mb-16 mt-4 border-t border-line bg-subsurface">
      <div className={`${container} flex flex-wrap items-center justify-between gap-6 py-8`}>
        <h2 id="notebook-heading" className="font-serif text-2xl font-semibold">
          マイ手帖
        </h2>
        <dl className="flex gap-8">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-sm text-muted">{stat.label}</dt>
              <dd className="font-num text-3xl font-bold tabular-nums">{hydrated ? stat.value : 0}</dd>
            </div>
          ))}
        </dl>
        <Link href="/saved/" className={buttonSecondary}>
          マイ手帖を開く
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
