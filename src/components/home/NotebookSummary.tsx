'use client';

import { ArrowRight, Bookmark, CircleCheck, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { MotionReveal } from '@/components/MotionReveal';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonSecondary, container } from '@/components/ui';
import { summarizeProgress } from '@/lib/progress-summary';
import type { HackSummary } from '@/types/hack';

export function NotebookSummary({ hacks }: { hacks: HackSummary[] }) {
  const { state, hydrated } = useUserProgress();
  const summary = summarizeProgress(hacks, state);
  // tone はカテゴリ色を借りて3指標を塗り分ける
  const stats = [
    { label: 'お気に入り', value: summary.bookmarked.length, tone: 'body', Icon: Bookmark },
    { label: '実践済み', value: summary.completed.length, tone: 'money', Icon: CircleCheck },
    { label: '手順の途中', value: summary.inProgress.length, tone: 'time', Icon: ListChecks },
  ];

  return (
    <section aria-labelledby="notebook-heading" className="-mb-16 mt-4 border-t border-line bg-subsurface">
      <div className={`${container} py-10`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="notebook-heading" className="section-title font-serif text-2xl font-semibold">
            マイ手帖
          </h2>
          <Link href="/saved/" className={buttonSecondary}>
            マイ手帖を開く
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <MotionReveal as="dl" className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {stats.map(({ label, value, tone, Icon }) => (
            <div
              key={label}
              data-category={tone}
              className="rounded-sm border border-t-[0.375rem] border-(--cat-line) border-t-(--cat) bg-card p-3 shadow-card sm:p-5"
            >
              <dt className="flex flex-col items-start gap-1 text-xs font-bold text-(--cat) sm:flex-row sm:items-center sm:gap-2 sm:text-sm">
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </dt>
              <dd className="mt-1 font-num text-4xl font-bold tabular-nums">{hydrated ? value : 0}</dd>
            </div>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
