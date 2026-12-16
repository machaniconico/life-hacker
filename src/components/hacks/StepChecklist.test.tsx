import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { StepChecklist } from '@/components/hacks/StepChecklist';
import { UserProgressProvider } from '@/components/UserProgressProvider';
import { STORAGE_KEY, parseProgress } from '@/lib/storage';

const steps = [
  { id: 'one', title: '一つ目', detail: '一つ目の詳細' },
  { id: 'two', title: '二つ目', detail: '二つ目の詳細' },
];

function setup() {
  return render(
    <UserProgressProvider>
      <StepChecklist slug="sample" steps={steps} />
    </UserProgressProvider>,
  );
}

const stored = () => parseProgress(window.localStorage.getItem(STORAGE_KEY));
const bar = () => screen.getByRole('progressbar', { name: '手順の進み具合' });
const box = (name: RegExp) => screen.getByRole('checkbox', { name });
const completeButton = () => screen.queryByRole('button', { name: 'この記事を実践済みにする' });

describe('StepChecklist', () => {
  it('チェックを切り替えると進捗が変わり、保存される', async () => {
    const user = userEvent.setup();
    setup();
    expect(bar()).toHaveAttribute('aria-valuenow', '0');

    await user.click(box(/一つ目/));
    expect(box(/一つ目/)).toBeChecked();
    expect(bar()).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(stored().stepChecks).toEqual({ sample: ['one'] });

    await user.click(box(/一つ目/));
    expect(bar()).toHaveAttribute('aria-valuenow', '0');
    expect(stored().stepChecks).toEqual({});
  });

  it('キーボードの Space で切り替えられる', async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(box(/一つ目/)).toHaveFocus();
    await user.keyboard(' ');
    expect(box(/一つ目/)).toBeChecked();
  });

  it('全完了で実践済みを提案し、ボタンを押すまで登録しない', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(box(/一つ目/));
    expect(completeButton()).not.toBeInTheDocument();
    await user.click(box(/二つ目/));
    expect(completeButton()).toBeInTheDocument();
    expect(stored().completed).toEqual([]);

    await user.click(completeButton()!);
    expect(stored().completed).toEqual(['sample']);
    expect(completeButton()).not.toBeInTheDocument();
    expect(screen.getByText('実践済みに記録しました')).toBeInTheDocument();
  });

  it('リセットでチェックだけを消し、実践済みは残す', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bookmarks: [],
        completed: ['sample'],
        stepChecks: { sample: ['one', 'two'], other: ['x'] },
      }),
    );
    setup();
    await user.click(screen.getByRole('button', { name: 'チェックをリセット' }));
    expect(box(/一つ目/)).not.toBeChecked();
    expect(box(/二つ目/)).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'チェックをリセット' })).toBeDisabled();
    expect(stored().stepChecks).toEqual({ other: ['x'] });
    expect(stored().completed).toEqual(['sample']);
  });

  it('記事にない step id は数えない', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bookmarks: [],
        completed: [],
        stepChecks: { sample: ['removed', 'one'] },
      }),
    );
    setup();
    expect(bar()).toHaveAttribute('aria-valuenow', '1');
    expect(completeButton()).not.toBeInTheDocument();
  });

  it('別タブの更新を反映する', () => {
    setup();
    act(() => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: 1, bookmarks: [], completed: [], stepChecks: { sample: ['two'] } }),
      );
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    });
    expect(box(/二つ目/)).toBeChecked();
  });
});
