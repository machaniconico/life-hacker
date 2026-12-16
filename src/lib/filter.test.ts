import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CRITERIA,
  filterHacks,
  matchesKeyword,
  parseCriteria,
  serializeCriteria,
  sortHacks,
  type FilterCriteria,
} from '@/lib/filter';
import type { HackSummary } from '@/types/hack';

function hack(slug: string, patch: Partial<HackSummary> = {}): HackSummary {
  return {
    slug,
    title: slug,
    summary: '要約',
    category: 'cooking',
    tags: [],
    durationMinutes: 10,
    difficulty: 'easy',
    featured: false,
    publishedAt: '2026-01-01',
    tools: [],
    stepIds: ['a', 'b'],
    ...patch,
  };
}

const criteria = (patch: Partial<FilterCriteria>): FilterCriteria => ({ ...DEFAULT_CRITERIA, ...patch });
const slugs = (list: HackSummary[]) => list.map((h) => h.slug);

describe('matchesKeyword', () => {
  const target = hack('x', {
    title: 'ＵＳＢ ケーブルの整理',
    summary: 'Desk まわり',
    tags: ['パソコン'],
    tools: ['結束バンド'],
  });

  it.each(['usb', 'ＵＳＢ', 'desk', 'DESK', 'ﾊﾟｿｺﾝ', '結束', 'ケーブル'])(
    '全角半角と大文字小文字を区別せず「%s」で一致する',
    (query) => {
      expect(matchesKeyword(target, query)).toBe(true);
    },
  );

  it('空白区切り(全角空白を含む)は AND 検索になる', () => {
    expect(matchesKeyword(target, 'usb\u3000整理')).toBe(true);
    expect(matchesKeyword(target, 'usb 掃除')).toBe(false);
  });

  it('空や空白だけの検索語はすべてに一致する', () => {
    expect(matchesKeyword(target, '')).toBe(true);
    expect(matchesKeyword(target, ' \u3000 ')).toBe(true);
  });

  it('正規表現の記号は文字として扱う', () => {
    expect(matchesKeyword(target, '.*')).toBe(false);
    expect(matchesKeyword(target, '(')).toBe(false);
  });
});

describe('filterHacks', () => {
  const list = [
    hack('m5', { durationMinutes: 5 }),
    hack('m6', { durationMinutes: 6, difficulty: 'medium' }),
    hack('m15', { durationMinutes: 15, category: 'digital', tags: ['仕事'] }),
    hack('m16', { durationMinutes: 16 }),
    hack('m29', { durationMinutes: 29 }),
    hack('m30', { durationMinutes: 30, difficulty: 'deep' }),
  ];

  it.each([
    ['5', ['m5']],
    ['15', ['m15', 'm5', 'm6']],
    ['16plus', ['m16', 'm29', 'm30']],
  ] as const)('所要時間 %s の境界', (time, expected) => {
    expect(slugs(filterHacks(list, criteria({ time }))).sort()).toEqual([...expected]);
  });

  it('カテゴリ、タグ、難易度を AND で絞る', () => {
    expect(slugs(filterHacks(list, criteria({ category: 'digital', tag: '仕事' })))).toEqual(['m15']);
    expect(filterHacks(list, criteria({ category: 'digital', difficulty: 'deep' }))).toEqual([]);
    expect(filterHacks(list, criteria({ tag: '存在しない' }))).toEqual([]);
  });

  it('状態で絞り込む', () => {
    const progress = { bookmarks: ['m5'], completed: ['m6'] };
    expect(slugs(filterHacks(list, criteria({ status: 'bookmarked' }), progress))).toEqual(['m5']);
    expect(slugs(filterHacks(list, criteria({ status: 'done' }), progress))).toEqual(['m6']);
    const todo = slugs(filterHacks(list, criteria({ status: 'todo' }), progress));
    expect(todo).toHaveLength(5);
    expect(todo).not.toContain('m6');
  });

  it('空の一覧は空を返す', () => {
    expect(filterHacks([], DEFAULT_CRITERIA)).toEqual([]);
  });
});

describe('sortHacks', () => {
  const list = [
    hack('b', { publishedAt: '2026-02-01', durationMinutes: 30, difficulty: 'deep' }),
    hack('a', { publishedAt: '2026-01-01', durationMinutes: 5, difficulty: 'medium' }),
    hack('c', { publishedAt: '2026-01-01', durationMinutes: 5, difficulty: 'easy', featured: true }),
  ];

  it('おすすめ順は特集、新しい順', () => {
    expect(slugs(sortHacks(list, 'recommended'))).toEqual(['c', 'b', 'a']);
  });

  it('短い順は同じ時間ならおすすめ順', () => {
    expect(slugs(sortHacks(list, 'shortest'))).toEqual(['c', 'a', 'b']);
  });

  it('難易度順はかんたんから', () => {
    expect(slugs(sortHacks(list, 'difficulty'))).toEqual(['c', 'a', 'b']);
  });

  it('元の配列を変更しない', () => {
    sortHacks(list, 'shortest');
    expect(slugs(list)).toEqual(['b', 'a', 'c']);
  });
});

describe('URL クエリ', () => {
  it('既定値は書き出さない', () => {
    expect(serializeCriteria(DEFAULT_CRITERIA)).toBe('');
  });

  it('書き出して読み戻すと同じ条件になる', () => {
    const value = criteria({
      q: '重曹 & クエン酸',
      category: 'cleaning',
      time: '15',
      difficulty: 'easy',
      tag: '水まわり',
      status: 'todo',
      sort: 'shortest',
    });
    expect(parseCriteria(new URLSearchParams(serializeCriteria(value)))).toEqual(value);
  });

  it('不正な値は既定値に戻し、長すぎる検索語は切り詰める', () => {
    const parsed = parseCriteria(
      new URLSearchParams(`category=x&time=7&difficulty=hard&status=y&sort=z&q=${'a'.repeat(500)}`),
    );
    expect(parsed).toEqual(criteria({ q: 'a'.repeat(100) }));
  });

  it('Object の組み込みプロパティ名をカテゴリとして受け付けない', () => {
    expect(parseCriteria(new URLSearchParams('category=toString')).category).toBe('all');
  });
});
