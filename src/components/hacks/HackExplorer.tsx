'use client';

import { RotateCcw, SearchX } from 'lucide-react';
import { useRef } from 'react';
import { FilterBar, FilterChips, activeFilters } from '@/components/hacks/FilterBar';
import { HackCard } from '@/components/hacks/HackCard';
import { useUrlCriteria } from '@/components/hacks/useUrlCriteria';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonPrimary, field } from '@/components/ui';
import {
  DEFAULT_CRITERIA,
  SORT_KEYS,
  SORT_LABELS,
  filterHacks,
  type FilterCriteria,
  type SortKey,
} from '@/lib/filter';
import type { HackSummary } from '@/types/hack';

export function HackExplorer({ hacks, tags }: { hacks: HackSummary[]; tags: string[] }) {
  const [criteria, update] = useUrlCriteria();
  const { state, hydrated } = useUserProgress();
  const results = filterHacks(hacks, criteria, state);
  // 状態での絞り込みは保存データの読込前に判定できない
  const waiting = criteria.status !== 'all' && !hydrated;
  const resultsRef = useRef<HTMLElement>(null);
  // 解除ボタン自体が消えるため、フォーカスを検索結果へ移す
  const release = (patch: Partial<FilterCriteria>) => {
    update(patch);
    resultsRef.current?.focus();
  };
  const reset = () => release({ ...DEFAULT_CRITERIA, sort: criteria.sort });

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div>
        <FilterBar criteria={criteria} tags={tags} onChange={update} />
      </div>

      <section ref={resultsRef} tabIndex={-1} aria-label="検索結果" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm">
            {waiting ? (
              '記録を読み込んでいます'
            ) : (
              <>
                <span className="font-num text-3xl font-bold tabular-nums text-shu-deep">{results.length}</span>
                <span className="text-muted"> / {hacks.length}件</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="shrink-0 text-sm font-medium">
              並び順
            </label>
            <select
              id="sort"
              value={criteria.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className={`${field} !w-auto`}
            >
              {SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <FilterChips criteria={criteria} onChange={release} />

        {waiting ? null : results.length === 0 ? (
          <div className="rounded-sm border border-line bg-subsurface px-6 py-12 text-center">
            <SearchX aria-hidden="true" className="mx-auto size-8 text-muted" />
            <h2 className="mt-3 font-serif text-xl font-semibold">条件に合う知恵がありません</h2>
            {activeFilters(criteria).length > 0 ? (
              <button type="button" onClick={reset} className={`${buttonPrimary} mt-5`}>
                <RotateCcw aria-hidden="true" className="size-4" />
                条件をすべてリセット
              </button>
            ) : null}
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {results.map((hack) => (
              <li key={hack.slug}>
                <HackCard hack={hack} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
