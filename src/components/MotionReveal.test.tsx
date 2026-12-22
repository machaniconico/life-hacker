import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionReveal } from '@/components/MotionReveal';

let notify: (isIntersecting: boolean) => void;
const disconnect = vi.fn();

function stubObserver() {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        notify = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
}

/** jsdom はレイアウトを持たないため、要素の上端位置を指定する */
const placeAt = (top: number) =>
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);

const setup = () =>
  render(
    <MotionReveal data-testid="reveal">
      <p>本文</p>
    </MotionReveal>,
  ).getByTestId('reveal');

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  disconnect.mockClear();
});

describe('MotionReveal', () => {
  it('IntersectionObserver がない環境では何も隠さない', () => {
    placeAt(5000);
    expect(setup()).not.toHaveAttribute('data-reveal');
    expect(screen.getByText('本文')).toBeVisible();
  });

  it('画面内にある内容は隠し直さない', () => {
    stubObserver();
    placeAt(100);
    expect(setup()).not.toHaveAttribute('data-reveal');
  });

  it('視差効果を減らす設定では何も隠さない', () => {
    stubObserver();
    placeAt(5000);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(setup()).not.toHaveAttribute('data-reveal');
  });

  it('画面外の内容は、入ってきた時点で表示に切り替える', () => {
    stubObserver();
    placeAt(5000);
    const node = setup();
    expect(node).toHaveAttribute('data-reveal', 'pending');
    act(() => notify(false));
    expect(node).toHaveAttribute('data-reveal', 'pending');
    act(() => notify(true));
    expect(node).toHaveAttribute('data-reveal', 'shown');
    expect(disconnect).toHaveBeenCalled();
  });
});
