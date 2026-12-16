import {
  isCategoryId,
  isDifficulty,
  type CategoryId,
  type Difficulty,
  type HackSummary,
} from '@/types/hack';

export const TIME_FILTERS = ['all', '5', '15', '16plus'] as const;
export const STATUS_FILTERS = ['all', 'bookmarked', 'todo', 'done'] as const;
export const SORT_KEYS = ['recommended', 'shortest', 'difficulty'] as const;

export type TimeFilter = (typeof TIME_FILTERS)[number];
export type StatusFilter = (typeof STATUS_FILTERS)[number];
export type SortKey = (typeof SORT_KEYS)[number];

export const TIME_LABELS: Record<TimeFilter, string> = {
  all: 'すべて',
  '5': '5分以内',
  '15': '15分以内',
  '16plus': '16分以上',
};

export const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'すべて',
  bookmarked: 'お気に入り',
  todo: '未実践',
  done: '実践済み',
};

export const SORT_LABELS: Record<SortKey, string> = {
  recommended: 'おすすめ順',
  shortest: '所要時間が短い順',
  difficulty: '難易度順',
};

export const MAX_QUERY_LENGTH = 100;

export interface FilterCriteria {
  q: string;
  category: CategoryId | 'all';
  time: TimeFilter;
  difficulty: Difficulty | 'all';
  /** 空文字はタグ指定なし */
  tag: string;
  status: StatusFilter;
  sort: SortKey;
}

export const DEFAULT_CRITERIA: FilterCriteria = {
  q: '',
  category: 'all',
  time: 'all',
  difficulty: 'all',
  tag: '',
  status: 'all',
  sort: 'recommended',
};

export interface ProgressSets {
  bookmarks: readonly string[];
  completed: readonly string[];
}

/** 全角半角(NFKC)と大文字小文字の違いを吸収する */
export function normalizeText(value: string): string {
  return value.normalize('NFKC').toLowerCase();
}

export function matchesKeyword(hack: HackSummary, query: string): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeText([hack.title, hack.summary, ...hack.tags, ...hack.tools].join('\n'));
  return tokens.every((token) => haystack.includes(token));
}

function matchesTime(minutes: number, time: TimeFilter): boolean {
  switch (time) {
    case 'all':
      return true;
    case '5':
      return minutes <= 5;
    case '15':
      return minutes <= 15;
    case '16plus':
      return minutes >= 16;
  }
}

function matchesStatus(slug: string, status: StatusFilter, progress: ProgressSets): boolean {
  switch (status) {
    case 'all':
      return true;
    case 'bookmarked':
      return progress.bookmarks.includes(slug);
    case 'todo':
      return !progress.completed.includes(slug);
    case 'done':
      return progress.completed.includes(slug);
  }
}

const DIFFICULTY_ORDER: Record<Difficulty, number> = { easy: 0, medium: 1, deep: 2 };

function compareRecommended(a: HackSummary, b: HackSummary): number {
  return (
    Number(b.featured) - Number(a.featured) ||
    b.publishedAt.localeCompare(a.publishedAt) ||
    a.slug.localeCompare(b.slug)
  );
}

export function sortHacks<T extends HackSummary>(hacks: readonly T[], sort: SortKey): T[] {
  const compare: Record<SortKey, (a: T, b: T) => number> = {
    recommended: compareRecommended,
    shortest: (a, b) => a.durationMinutes - b.durationMinutes || compareRecommended(a, b),
    difficulty: (a, b) =>
      DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty] ||
      a.durationMinutes - b.durationMinutes ||
      compareRecommended(a, b),
  };
  return [...hacks].sort(compare[sort]);
}

export function filterHacks<T extends HackSummary>(
  hacks: readonly T[],
  criteria: FilterCriteria,
  progress: ProgressSets = { bookmarks: [], completed: [] },
): T[] {
  const matched = hacks.filter(
    (hack) =>
      matchesKeyword(hack, criteria.q) &&
      (criteria.category === 'all' || hack.category === criteria.category) &&
      matchesTime(hack.durationMinutes, criteria.time) &&
      (criteria.difficulty === 'all' || hack.difficulty === criteria.difficulty) &&
      (criteria.tag === '' || hack.tags.includes(criteria.tag)) &&
      matchesStatus(hack.slug, criteria.status, progress),
  );
  return sortHacks(matched, criteria.sort);
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value ?? '') ? (value as T) : fallback;
}

export function parseCriteria(params: { get(name: string): string | null }): FilterCriteria {
  const category = params.get('category');
  const difficulty = params.get('difficulty');
  return {
    q: (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH),
    category: isCategoryId(category) ? category : 'all',
    time: pick(params.get('time'), TIME_FILTERS, 'all'),
    difficulty: isDifficulty(difficulty) ? difficulty : 'all',
    tag: (params.get('tag') ?? '').slice(0, MAX_QUERY_LENGTH),
    status: pick(params.get('status'), STATUS_FILTERS, 'all'),
    sort: pick(params.get('sort'), SORT_KEYS, 'recommended'),
  };
}

/** 既定値は URL に書かない */
export function serializeCriteria(criteria: FilterCriteria): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_CRITERIA) as (keyof FilterCriteria)[]) {
    if (criteria[key] !== DEFAULT_CRITERIA[key]) params.set(key, criteria[key]);
  }
  return params.toString();
}
