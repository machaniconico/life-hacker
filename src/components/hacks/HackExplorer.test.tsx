import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSyncExternalStore } from 'react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { HackExplorer } from '@/components/hacks/HackExplorer';
import { UserProgressProvider } from '@/components/UserProgressProvider';
import type { HackSummary } from '@/types/hack';

// Next.js は history.replaceState を監視し、useSearchParams を「後から」更新する。
// autoDeliver を false にすると通知を止め、deliver で任意の時点の値を届けられる。
const listeners = new Set<() => void>();
const nativeReplace = window.history.replaceState.bind(window.history);
let routerSearch = '';
let autoDeliver = true;

function deliver(search: string = window.location.search) {
  routerSearch = search;
  listeners.forEach((listener) => listener());
}

vi.mock('next/navigation', () => ({
  useSearchParams: () => {
    const search = useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      () => routerSearch,
    );
    return new URLSearchParams(search);
  },
}));

beforeAll(() => {
  window.history.replaceState = (data, unused, url) => {
    nativeReplace(data, unused, url);
    if (autoDeliver) deliver();
  };
});
afterAll(() => {
  window.history.replaceState = nativeReplace;
});

/** テスト開始時と外部遷移の模擬に使う */
function navigate(url: string) {
  nativeReplace(null, '', url);
  deliver();
}

beforeEach(() => {
  autoDeliver = true;
  navigate('/hacks/');
});

const base = {
  summary: '要約',
  tags: [],
  difficulty: 'easy',
  featured: false,
  publishedAt: '2026-01-01',
  tools: [],
  stepIds: ['a', 'b'],
} satisfies Partial<HackSummary>;

const hacks: HackSummary[] = [
  { ...base, slug: 'soda', title: '重曹の使い方', category: 'cleaning', durationMinutes: 15 },
  { ...base, slug: 'rice', title: '冷凍ごはん', category: 'cooking', durationMinutes: 5 },
];

const setup = () =>
  render(
    <UserProgressProvider>
      <HackExplorer hacks={hacks} tags={[]} />
    </UserProgressProvider>,
  );
const titles = () => screen.queryAllByRole('heading', { level: 2 }).map((h) => h.textContent);
const input = () => screen.getByRole('searchbox', { name: 'キーワード' });
const chip = (group: string, name: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('button', { name });

describe('HackExplorer の URL 同期', () => {
  it('URL の条件を画面に復元する', () => {
    navigate('/hacks/?category=cooking&sort=shortest');
    setup();
    expect(titles()).toEqual(['冷凍ごはん']);
    expect(chip('カテゴリ', '料理・キッチン')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('カテゴリ', 'すべて')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('combobox', { name: '並び順' })).toHaveValue('shortest');
  });

  it('入力と選択を URL に反映する', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(input(), '重曹');
    expect(input()).toHaveValue('重曹');
    expect(new URLSearchParams(window.location.search).get('q')).toBe('重曹');
    expect(titles()).toEqual(['重曹の使い方']);

    await user.click(chip('所要時間', '16分以上'));
    expect(new URLSearchParams(window.location.search).get('time')).toBe('16plus');
    expect(screen.getByRole('heading', { name: '条件に合う知恵がありません' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '条件をすべてリセット' }));
    expect(window.location.search).toBe('');
    expect(input()).toHaveValue('');
    expect(titles()).toHaveLength(2);
  });

  it('外部からの URL 変更を条件に反映する', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(input(), '重曹');
    act(() => navigate('/hacks/'));
    expect(input()).toHaveValue('');
    expect(titles()).toHaveLength(2);
  });

  it('遅れて届いた途中の値で入力が巻き戻らない', async () => {
    const user = userEvent.setup();
    setup();
    autoDeliver = false;
    await user.type(input(), 'ab');
    act(() => deliver('?q=a'));
    expect(input()).toHaveValue('ab');
    act(() => deliver());
    expect(input()).toHaveValue('ab');
  });

  it('途中の値が届かないまま入力と削除をしても、外部遷移で条件が解除される', async () => {
    const user = userEvent.setup();
    setup();
    autoDeliver = false;
    await user.type(input(), 'a');
    await user.clear(input());
    act(() => deliver());
    await user.type(input(), 'a');
    act(() => deliver());
    act(() => navigate('/hacks/'));
    expect(input()).toHaveValue('');
    expect(titles()).toHaveLength(2);
  });

  it('アドレス欄の書き込みが拒否されても入力を保つ', async () => {
    const user = userEvent.setup();
    setup();
    const patched = window.history.replaceState;
    window.history.replaceState = () => {
      throw new DOMException('rate limit', 'SecurityError');
    };
    await user.type(input(), '重曹');
    act(() => deliver('?q=%E9%87%8D%E6%9B%B9'));
    expect(input()).toHaveValue('重曹');
    window.history.replaceState = patched;
  });

  it('条件を解除するとフォーカスが検索結果に移る', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(input(), '重曹');
    await user.click(screen.getByRole('button', { name: 'キーワード: 重曹 を解除' }));
    expect(screen.getByRole('region', { name: '検索結果' })).toHaveFocus();
  });

  it('お気に入り状態で絞り込める', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'お気に入り: 冷凍ごはん' }));
    await user.click(chip('状態', 'お気に入り'));
    expect(titles()).toEqual(['冷凍ごはん']);
  });

  it('16分以上を選ぶと20分の記事が残る', async () => {
    const user = userEvent.setup();
    render(
      <UserProgressProvider>
        <HackExplorer
          hacks={[...hacks, { ...base, slug: 'pan', title: 'フライパン一つ', category: 'cooking', durationMinutes: 20 }]}
          tags={[]}
        />
      </UserProgressProvider>,
    );
    await user.click(chip('所要時間', '16分以上'));
    expect(titles()).toEqual(['フライパン一つ']);
    expect(chip('所要時間', '16分以上')).toHaveAttribute('aria-pressed', 'true');
  });
});
