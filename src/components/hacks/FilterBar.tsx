'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { buttonSecondary, field } from '@/components/ui';
import {
  DEFAULT_CRITERIA,
  MAX_QUERY_LENGTH,
  STATUS_FILTERS,
  STATUS_LABELS,
  TIME_FILTERS,
  TIME_LABELS,
  type FilterCriteria,
} from '@/lib/filter';
import { CATEGORIES, CATEGORY_IDS, DIFFICULTY_IDS, DIFFICULTY_LABELS, isCategoryId } from '@/types/hack';

interface Option {
  value: string;
  label: string;
}

/** 1クリックで切り替えるチップ群。segmented は2列の等幅ボタンにする。 */
function ChipGroup({
  legend,
  value,
  options,
  onChange,
  segmented,
}: {
  legend: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  segmented?: boolean;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-medium lg:mb-1">{legend}</legend>
      <div className={segmented ? 'grid grid-cols-2 gap-2 lg:gap-1.5' : 'flex flex-wrap gap-2 lg:gap-1.5'}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            data-category={isCategoryId(option.value) ? option.value : undefined}
            onClick={() => onChange(option.value)}
            className="min-h-11 min-w-11 lg:min-h-10 cursor-pointer rounded-sm border border-(--cat-line) bg-card px-3 text-sm font-medium transition-[color,background-color,border-color,scale] duration-200 ease-magazine hover:border-(--cat) hover:text-(--cat) active:scale-[0.98] data-category:border-l-4 data-category:border-l-(--cat) aria-pressed:border-(--cat) aria-pressed:bg-(--cat) aria-pressed:text-white forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]"
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const ALL: Option = { value: 'all', label: 'すべて' };

type ChipKey = 'q' | 'category' | 'time' | 'difficulty' | 'tag' | 'status';

export function activeFilters(criteria: FilterCriteria): { key: ChipKey; label: string }[] {
  const chips: { key: ChipKey; label: string }[] = [];
  if (criteria.q) chips.push({ key: 'q', label: `キーワード: ${criteria.q}` });
  if (criteria.category !== 'all') {
    chips.push({ key: 'category', label: CATEGORIES[criteria.category].label });
  }
  if (criteria.time !== 'all') chips.push({ key: 'time', label: TIME_LABELS[criteria.time] });
  if (criteria.difficulty !== 'all') {
    chips.push({ key: 'difficulty', label: DIFFICULTY_LABELS[criteria.difficulty] });
  }
  if (criteria.tag) chips.push({ key: 'tag', label: `タグ: ${criteria.tag}` });
  if (criteria.status !== 'all') chips.push({ key: 'status', label: STATUS_LABELS[criteria.status] });
  return chips;
}

export function FilterBar({
  criteria,
  tags,
  onChange,
}: {
  criteria: FilterCriteria;
  tags: string[];
  onChange: (patch: Partial<FilterCriteria>) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedCount = activeFilters(criteria).filter((chip) => chip.key !== 'q').length;
  const tagValues = criteria.tag && !tags.includes(criteria.tag) ? [criteria.tag, ...tags] : tags;

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-4 lg:space-y-3">
      <div>
        <label htmlFor="q" className="mb-1 block text-sm font-medium">
          キーワード
        </label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted" />
          <input
            id="q"
            type="search"
            value={criteria.q}
            maxLength={MAX_QUERY_LENGTH}
            autoComplete="off"
            placeholder="例: 重曹、冷凍"
            onChange={(e) => onChange({ q: e.target.value })}
            className={`${field} pl-9`}
          />
        </div>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="filter-fields"
        onClick={() => setOpen(!open)}
        className={`${buttonSecondary} w-full lg:hidden`}
      >
        <SlidersHorizontal aria-hidden="true" className="size-4" />
        絞り込み{selectedCount > 0 ? ` (${selectedCount})` : ''}
      </button>

      <div id="filter-fields" className={`${open ? 'grid' : 'hidden'} gap-5 sm:grid-cols-2 lg:grid lg:grid-cols-1 lg:gap-3`}>
        <ChipGroup
          legend="カテゴリ"
          value={criteria.category}
          options={[ALL, ...CATEGORY_IDS.map((id) => ({ value: id, label: CATEGORIES[id].label }))]}
          onChange={(value) => onChange({ category: value as FilterCriteria['category'] })}
        />
        <ChipGroup
          segmented
          legend="所要時間"
          value={criteria.time}
          options={TIME_FILTERS.map((value) => ({ value, label: TIME_LABELS[value] }))}
          onChange={(value) => onChange({ time: value as FilterCriteria['time'] })}
        />
        <ChipGroup
          segmented
          legend="難易度"
          value={criteria.difficulty}
          options={[ALL, ...DIFFICULTY_IDS.map((value) => ({ value, label: DIFFICULTY_LABELS[value] }))]}
          onChange={(value) => onChange({ difficulty: value as FilterCriteria['difficulty'] })}
        />
        <ChipGroup
          segmented
          legend="状態"
          value={criteria.status}
          options={STATUS_FILTERS.map((value) => ({ value, label: STATUS_LABELS[value] }))}
          onChange={(value) => onChange({ status: value as FilterCriteria['status'] })}
        />
        <div>
          <label htmlFor="tag" className="mb-1.5 block text-sm font-medium">
            タグ
          </label>
          <select id="tag" value={criteria.tag} onChange={(e) => onChange({ tag: e.target.value })} className={field}>
            <option value="">すべて</option>
            {tagValues.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </div>
    </form>
  );
}

export function FilterChips({
  criteria,
  onChange,
}: {
  criteria: FilterCriteria;
  onChange: (patch: Partial<FilterCriteria>) => void;
}) {
  const chips = activeFilters(criteria);
  if (chips.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="適用中の条件">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            aria-label={`${chip.label} を解除`}
            onClick={() => onChange({ [chip.key]: DEFAULT_CRITERIA[chip.key] })}
            className={`${buttonSecondary} !px-3`}
          >
            <span className="max-w-60 truncate">{chip.label}</span>
            <X aria-hidden="true" className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
