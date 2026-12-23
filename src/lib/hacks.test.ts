// @vitest-environment node
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CRITERIA, TIME_FILTERS, filterHacks, sortHacks, type TimeFilter } from '@/lib/filter';
import {
  CONTENT_DIR,
  getRelatedHacks,
  loadHacks,
  markdownToHtml,
  parseHack,
  toSummary,
} from '@/lib/hacks';
import { parseProgress } from '@/lib/storage';
import { CATEGORY_IDS, hackFrontmatterSchema } from '@/types/hack';

const hacks = loadHacks();

const validSource = (overrides = '') => `---
slug: sample
title: 見本
summary: 要約
category: cooking
tags: [見本]
durationMinutes: 5
difficulty: easy
featured: false
publishedAt: "2026-01-01"
tools: [鍋]
steps:
  - { id: a, title: 一, detail: 詳細 }
  - { id: b, title: 二, detail: 詳細 }
caution: 注意
${overrides}---

## 見出し

本文
`;

describe('content/hacks', () => {
  it('65本の記事があり、すべて読み込める', () => {
    expect(fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'))).toHaveLength(65);
    expect(hacks).toHaveLength(65);
  });

  it('全記事が Zod スキーマに適合する', () => {
    for (const { html, ...frontmatter } of hacks) {
      expect(html).not.toBe('');
      expect(hackFrontmatterSchema.safeParse(frontmatter).success, frontmatter.slug).toBe(true);
    }
  });

  it('slug が重複しない', () => {
    expect(new Set(hacks.map((h) => h.slug)).size).toBe(hacks.length);
  });

  it('8カテゴリの記事数が期待値と一致する', () => {
    const expected = {
      cleaning: 7,
      cooking: 8,
      storage: 6,
      time: 10,
      money: 6,
      digital: 8,
      body: 9,
      mind: 11,
    };
    for (const category of CATEGORY_IDS) {
      const count = hacks.filter((h) => h.category === category).length;
      expect(count, category).toBe(expected[category]);
    }
  });

  it('トップの「暮らしの土台」棚に睡眠・食事・勉強法の既存記事が2本ずつ残る', () => {
    const foundation = hacks.filter((hack) => hack.tags.includes('暮らしの土台'));
    const shelf = sortHacks(foundation.map(toSummary), 'recommended').slice(0, 6);
    expect(shelf.map((hack) => hack.slug).sort()).toEqual([
      'active-recall-blank-sheet',
      'protein-first-plate-ratio',
      'sleep-90-minute-wind-down',
      'sleep-worry-dump-pad',
      'smart-hydration-snack-design',
      'spaced-repetition-1-3-7-30',
    ]);
  });

  it('steps は2〜5件で、空の項目や重複 id がない', () => {
    for (const hack of hacks) {
      expect(hack.steps.length, hack.slug).toBeGreaterThanOrEqual(2);
      expect(hack.steps.length, hack.slug).toBeLessThanOrEqual(5);
      expect(new Set(hack.steps.map((s) => s.id)).size).toBe(hack.steps.length);
      for (const step of hack.steps) {
        expect(step.title.trim()).not.toBe('');
        expect(step.detail.trim()).not.toBe('');
      }
    }
  });

  it('本文の Markdown が HTML に変換される', () => {
    for (const hack of hacks) {
      expect(hack.html, hack.slug).toContain('<h2>');
      expect(hack.html).toContain('<p>');
      expect(hack.html).not.toMatch(/^## /m);
    }
  });
});

describe('markdownToHtml', () => {
  it('GFM の表を変換する', () => {
    expect(markdownToHtml('| a |\n| - |\n| 1 |')).toContain('<table>');
  });

  it('生の HTML と危険な URL を取り除く', () => {
    const html = markdownToHtml(
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[x](javascript:alert(1))',
    );
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('javascript:');
  });
});

describe('parseHack', () => {
  it('正しい記事を読み込む', () => {
    expect(parseHack('sample.md', validSource()).slug).toBe('sample');
  });

  it.each([
    ['未知のキー', 'sample.md', validSource('extra: 1\n'), /frontmatter/],
    ['ファイル名と slug の不一致', 'other.md', validSource(), /一致しません/],
    ['step が1件', 'sample.md', validSource().replace(/ {2}- \{ id: b.*\n/, ''), /steps/],
    ['step id の重複', 'sample.md', validSource().replace('id: b', 'id: a'), /重複/],
    ['本文が空', 'sample.md', validSource().replace('## 見出し\n\n本文\n', ''), /本文が空/],
  ])('%sはエラーになる', (_name, file, source, message) => {
    expect(() => parseHack(file, source)).toThrow(message);
  });
});

describe('getRelatedHacks', () => {
  const summaries = hacks.map(toSummary);

  it('自分自身を含まず、同カテゴリを優先して最大3件返す', () => {
    const related = getRelatedHacks('frozen-rice-wrap', summaries);
    expect(related).toHaveLength(3);
    expect(related.map((h) => h.slug)).not.toContain('frozen-rice-wrap');
    expect(related[0].category).toBe('cooking');
  });

  it('存在しない slug には空配列を返す', () => {
    expect(getRelatedHacks('missing', summaries)).toEqual([]);
  });

  it('カテゴリもタグも重ならない記事は含めない', () => {
    const [base] = summaries;
    const unrelated = { ...base, slug: 'u', category: 'digital' as const, tags: ['無関係'] };
    expect(getRelatedHacks(base.slug, [base, unrelated])).toEqual([]);
  });
});

describe('ホームの検索プレースホルダと記事の対応', () => {
  const summaries = hacks.map(toSummary);

  it.each(['集中', 'デトックス', '睡眠', '習慣'])('「%s」で記事が2件以上見つかる', (q) => {
    expect(filterHacks(summaries, { ...DEFAULT_CRITERIA, q }).length).toBeGreaterThanOrEqual(2);
  });
});

describe('所要時間フィルタと記事の対応', () => {
  const summaries = hacks.map(toSummary);
  const slugsFor = (time: TimeFilter) =>
    filterHacks(summaries, { ...DEFAULT_CRITERIA, time }).map((hack) => hack.slug);

  it('全記事がいずれかの時間帯に一致する', () => {
    const covered = new Set(TIME_FILTERS.filter((time) => time !== 'all').flatMap(slugsFor));
    expect([...covered].sort()).toEqual(summaries.map((hack) => hack.slug).sort());
  });

  it('20分の記事は16分以上に含まれる', () => {
    expect(slugsFor('16plus')).toEqual(expect.arrayContaining(['fridge-home-positions', 'one-pan-sequence']));
  });
});

describe('ID の長さ上限は記事検証と保存データで一致する', () => {
  const valid = (slug: string, stepId: string) =>
    hackFrontmatterSchema.safeParse({
      slug,
      title: '見本',
      summary: '要約',
      category: 'cooking',
      tags: ['見本'],
      durationMinutes: 5,
      difficulty: 'easy',
      featured: false,
      publishedAt: '2026-01-01',
      tools: ['鍋'],
      steps: [
        { id: stepId, title: '一', detail: '詳細' },
        { id: 'b', title: '二', detail: '詳細' },
      ],
      caution: '注意',
    }).success;

  it('101文字の slug と手順 ID は記事検証で拒否する', () => {
    expect(valid('a'.repeat(101), 'a')).toBe(false);
    expect(valid('sample', 'a'.repeat(101))).toBe(false);
  });

  it('100文字の slug と手順 ID は記事検証を通り、保存データの再読み込みでも消えない', () => {
    const id = 'a'.repeat(100);
    expect(valid(id, id)).toBe(true);
    const state = { version: 1 as const, bookmarks: [id], completed: [id], stepChecks: { [id]: [id] } };
    expect(parseProgress(JSON.stringify(state))).toEqual(state);
  });
});
