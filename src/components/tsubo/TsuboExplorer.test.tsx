import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TsuboExplorer } from './TsuboExplorer';

const group = (name: string) => within(screen.getByRole('group', { name }));
const button = (section: string, name: string | RegExp) => group(section).getByRole('button', { name });
const detail = (name: string) => screen.getByRole('article', { name: name + 'の詳細' });

describe('TsuboExplorer', () => {
  it('初期状態では全10か所と合谷の詳細を表示する', () => {
    render(<TsuboExplorer />);
    expect(group('人体図').getAllByRole('button')).toHaveLength(10);
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(10);
    expect(button('人体図', /01 合谷/)).toHaveAttribute('aria-pressed', 'true');
    expect(detail('合谷')).toHaveTextContent('妊娠中は避けてください');
  });

  it('部位とお悩みを組み合わせ、該当するツボに切り替える', async () => {
    const user = userEvent.setup();
    render(<TsuboExplorer />);
    await user.click(button('部位', '頭・首・肩'));
    expect(screen.getByRole('status')).toHaveTextContent('4件');
    expect(button('部位', '頭・首・肩')).toHaveAttribute('aria-pressed', 'true');
    await user.click(button('お悩み', '目の疲れ'));
    expect(button('お悩み', 'すべて')).toHaveAttribute('aria-pressed', 'false');
    expect(group('人体図').getAllByRole('button')).toHaveLength(2);
    expect(detail('睛明')).toHaveTextContent('眼球は押さない');
  });

  it('該当なしから全件に戻り、件数にフォーカスする', async () => {
    const user = userEvent.setup();
    render(<TsuboExplorer />);
    await user.click(button('部位', '足・脚'));
    await user.click(button('お悩み', '目の疲れ'));
    expect(screen.getByRole('status')).toHaveTextContent('0件');
    expect(screen.queryByRole('article', { name: /の詳細$/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '絞り込みを戻す' }));
    expect(screen.getByRole('heading', { name: /10件/ })).toHaveFocus();
    for (const label of ['部位', 'お悩み']) {
      expect(button(label, 'すべて')).toHaveAttribute('aria-pressed', 'true');
    }
    expect(detail('合谷')).toBeInTheDocument();
  });

  it('詳細にフォーカスする時点で選んだツボの名前が反映されている', async () => {
    const user = userEvent.setup();
    render(<TsuboExplorer />);
    const focusedLabels: (string | null)[] = [];
    const article = detail('合谷');
    article.addEventListener('focus', () => {
      focusedLabels.push(article.getAttribute('aria-label'));
    });

    await user.click(within(screen.getByRole('list')).getByRole('button', { name: /内関/ }));

    expect(focusedLabels).toEqual(['内関の詳細']);
  });

  it('図のキー操作と一覧のクリックで詳細と選択状態を同期する', async () => {
    const user = userEvent.setup();
    render(<TsuboExplorer />);
    button('人体図', /三陰交/).focus();
    await user.keyboard('{Enter}');
    expect(detail('三陰交')).toHaveFocus();
    expect(detail('三陰交')).toHaveTextContent('指4本分上');
    const list = within(screen.getByRole('list'));
    expect(list.getByRole('button', { name: /三陰交/ })).toHaveAttribute('aria-pressed', 'true');
    await user.click(list.getByRole('button', { name: /内関/ }));
    expect(detail('内関')).toHaveTextContent('指3本分');
    expect(button('人体図', /内関/)).toHaveAttribute('aria-pressed', 'true');
    expect(button('人体図', /三陰交/)).toHaveAttribute('aria-pressed', 'false');
  });
});
