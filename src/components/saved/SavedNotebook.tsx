'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { HackRow } from '@/components/hacks/HackRow';
import { DataManager } from '@/components/saved/DataManager';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonPrimary, textLink } from '@/components/ui';
import { summarizeProgress } from '@/lib/progress-summary';
import { CATEGORIES, type HackSummary } from '@/types/hack';

const TABS = [
  { id: 'bookmarked', label: 'お気に入り', empty: 'お気に入りはまだありません' },
  { id: 'completed', label: '実践済み', empty: '実践済みの知恵はまだありません' },
  { id: 'inProgress', label: '手順の途中', empty: '手順の途中の知恵はありません' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function SavedNotebook({ hacks }: { hacks: HackSummary[] }) {
  const { state, hydrated } = useUserProgress();
  const [active, setActive] = useState<TabId>('bookmarked');
  const tabRefs = useRef(new Map<TabId, HTMLButtonElement>());
  const summary = summarizeProgress(hacks, state);

  const rows: Record<TabId, { hack: HackSummary; note?: string }[]> = {
    bookmarked: summary.bookmarked.map((hack) => ({ hack })),
    completed: summary.completed.map((hack) => ({ hack })),
    inProgress: summary.inProgress.map(({ hack, done }) => ({
      hack,
      note: `${done} / ${hack.stepIds.length} 手順まで完了`,
    })),
  };

  function onTabKeyDown(event: React.KeyboardEvent, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = TABS[moves[event.key]].id;
    setActive(next);
    tabRefs.current.get(next)?.focus();
  }

  if (!hydrated) return <p className="py-12 text-muted">記録を読み込んでいます</p>;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div role="tablist" aria-label="記録の種類" className="flex border-b border-line">
          {TABS.map((tab, index) => (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) tabRefs.current.set(tab.id, node);
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={active === tab.id ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
              className="-mb-px min-h-11 flex-1 cursor-pointer whitespace-nowrap border-b-2 border-transparent px-2 text-sm font-medium text-muted transition-colors duration-200 hover:text-ink aria-selected:border-shu aria-selected:font-bold aria-selected:text-shu-deep sm:flex-none sm:px-5"
            >
              {tab.label}{' '}
              <span className="font-num tabular-nums">{rows[tab.id].length}</span>
            </button>
          ))}
        </div>

        {TABS.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            hidden={active !== tab.id}
            tabIndex={0}
          >
            {rows[tab.id].length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-sm border border-line bg-subsurface px-4 py-12 text-center lg:min-h-80">
                <p className="text-balance [word-break:auto-phrase]">{tab.empty}</p>
                <Link href="/hacks/" className={buttonPrimary}>
                  辞典一覧から探す
                </Link>
                <Link href="/#featured-heading" className={textLink}>
                  まずはおすすめの知恵を見る
                </Link>
              </div>
            ) : (
              <ul className="mt-4 grid gap-3">
                {rows[tab.id].map(({ hack, note }) => (
                  <HackRow key={hack.slug} hack={hack} note={note} headingLevel={2} />
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-10">
        <section aria-labelledby="achievement-heading">
          <h2 id="achievement-heading" className="section-title font-serif text-xl font-semibold">
            カテゴリ別の達成率
          </h2>
          <ul className="mt-4 space-y-4">
            {summary.achievements.map(({ category, done, total }) => (
              <li key={category} data-category={category}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <Link
                    href={`/categories/${category}/`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium text-(--cat) hover:underline"
                  >
                    <CategoryIcon category={category} />
                    {CATEGORIES[category].label}
                  </Link>
                  <span className="font-num tabular-nums text-muted">
                    {done} / {total}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${CATEGORIES[category].label}の達成率`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={done}
                  className="mt-1 h-2 overflow-hidden rounded-sm bg-line"
                >
                  <div
                    className="h-full origin-left bg-(--cat) transition-transform duration-300 ease-magazine"
                    style={{ transform: `scaleX(${total === 0 ? 0 : done / total})` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
        <DataManager hacks={hacks} />
      </div>
    </div>
  );
}
