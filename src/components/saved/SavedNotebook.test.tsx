import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArticleActions } from '@/components/hacks/ArticleActions';
import { SavedNotebook } from '@/components/saved/SavedNotebook';
import { SaveWarning } from '@/components/SaveWarning';
import { UserProgressProvider } from '@/components/UserProgressProvider';
import { STORAGE_KEY, parseProgress } from '@/lib/storage';
import type { HackSummary } from '@/types/hack';

const hack: HackSummary = {
  slug: 'rice',
  title: '冷凍ごはん',
  summary: '要約',
  category: 'cooking',
  tags: [],
  durationMinutes: 5,
  difficulty: 'easy',
  featured: false,
  publishedAt: '2026-01-01',
  tools: [],
  stepIds: ['a', 'b'],
};

const current = { version: 1, bookmarks: ['rice'], completed: [], stepChecks: {} };
const stored = () => parseProgress(window.localStorage.getItem(STORAGE_KEY));

function setup() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  return render(
    <UserProgressProvider>
      <SavedNotebook hacks={[hack]} />
    </UserProgressProvider>,
  );
}

const jsonFile = (value: unknown) =>
  new File([JSON.stringify(value)], 'backup.json', { type: 'application/json' });

describe('SavedNotebook', () => {
  it('矢印キーと Home/End でタブを移動する', async () => {
    const user = userEvent.setup();
    setup();
    const tab = (name: RegExp) => screen.getByRole('tab', { name });
    tab(/お気に入り 1/).focus();
    await user.keyboard('{ArrowRight}');
    expect(tab(/実践済み/)).toHaveFocus();
    expect(tab(/実践済み/)).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(tab(/手順の途中/)).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab(/お気に入り/)).toHaveFocus();
  });

  it('読み込みは確認してから置き換え、やめると変えない', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const next = { version: 1, bookmarks: [], completed: ['rice', 'unknown'], stepChecks: {} };

    await user.upload(input, jsonFile(next));
    // 存在しない記事は件数に含めない
    expect(screen.getByRole('alertdialog')).toHaveTextContent('実践済み1件');
    await user.click(screen.getByRole('button', { name: 'やめる' }));
    expect(stored()).toEqual(current);
    expect(input).toHaveFocus();

    await user.upload(input, jsonFile(next));
    await user.click(screen.getByRole('button', { name: '置き換える' }));
    expect(stored()).toEqual(next);
    expect(screen.getByRole('progressbar', { name: '料理・キッチンの達成率' })).toHaveAttribute(
      'aria-valuenow',
      '1',
    );
  });

  it('壊れたファイルは理由を表示して何も変えない', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await user.upload(input, new File(['{oops'], 'bad.json', { type: 'application/json' }));
    expect(await screen.findByText(/JSON として読み込めません/)).toBeInTheDocument();
    expect(stored()).toEqual(current);
  });

  it('消去は確認が必要で、Escape で取り消せる', async () => {
    const user = userEvent.setup();
    setup();
    const open = screen.getByRole('button', { name: 'すべての記録を消去' });
    await user.click(open);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(open).toHaveFocus();
    expect(stored()).toEqual(current);

    await user.click(open);
    await user.click(screen.getByRole('button', { name: '消去する' }));
    expect(stored().bookmarks).toEqual([]);
  });
});

describe('記録管理の保護', () => {
  afterEach(() => vi.restoreAllMocks());

  it('初回の読み込みに失敗したら警告を出し、空のバックアップを書き出させない', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const createUrl = vi.fn(() => 'blob:x');
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createUrl });
    render(
      <UserProgressProvider>
        <SaveWarning />
        <SavedNotebook hacks={[hack]} />
      </UserProgressProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('ブラウザの記録を読み込めません');
    const exportButton = screen.getByRole('button', { name: 'JSONで書き出す' });
    expect(exportButton).toBeDisabled();
    await user.click(exportButton);
    expect(createUrl).not.toHaveBeenCalled();
    expect(screen.getByText('ブラウザの記録を読み込めないため、書き出しできません')).toBeInTheDocument();
  });

  it('A, B の順に選んで B, A の順に読み終えても、最後に選んだ B だけを確認に出す', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const deferredFile = (value: unknown, name: string) => {
      let resolve!: (text: string) => void;
      const file = jsonFile(value);
      Object.defineProperty(file, 'name', { value: name });
      Object.defineProperty(file, 'text', {
        value: () => new Promise<string>((r) => (resolve = r)),
      });
      return { file, resolve: () => resolve(JSON.stringify(value)) };
    };
    const a = deferredFile({ version: 1, bookmarks: [], completed: [], stepChecks: {} }, 'a.json');
    const bState = { version: 1, bookmarks: [], completed: ['rice'], stepChecks: {} };
    const b = deferredFile(bState, 'b.json');

    await user.upload(input, a.file);
    await user.upload(input, b.file);
    await act(async () => b.resolve());
    expect(screen.getByRole('alertdialog')).toHaveTextContent('お気に入り0件、実践済み1件');
    await act(async () => a.resolve());
    expect(screen.getByRole('alertdialog')).toHaveTextContent('お気に入り0件、実践済み1件');

    await user.click(screen.getByRole('button', { name: '置き換える' }));
    expect(stored()).toEqual(bState);
  });

  it('読み取り中に消去の確認を開いたら、遅れて届いた読み取り結果で置き換えない', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    let resolve!: (text: string) => void;
    const file = jsonFile({});
    Object.defineProperty(file, 'text', { value: () => new Promise<string>((r) => (resolve = r)) });

    await user.upload(input, file);
    await user.click(screen.getByRole('button', { name: 'すべての記録を消去' }));
    await act(async () => resolve(JSON.stringify({ version: 1, bookmarks: [], completed: [], stepChecks: {} })));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('記録を消去しますか');
  });
});

describe('ArticleActions', () => {
  it.each([
    ['成功', () => Promise.resolve(), 'URLをコピーしました'],
    ['失敗', () => Promise.reject(new Error('denied')), 'コピーできませんでした'],
  ])('URL コピーの%sを通知する', async (_name, writeText, message) => {
    const user = userEvent.setup();
    // userEvent.setup が clipboard を差し替えるため、その後で置き換える
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(
      <UserProgressProvider>
        <ArticleActions slug="rice" title="冷凍ごはん" />
      </UserProgressProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'URLをコピー' }));
    expect(await screen.findByText(new RegExp(message))).toBeInTheDocument();
  });
});
