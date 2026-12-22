'use client';

import { useEffect, useRef } from 'react';

/**
 * 画面に入ったときに子要素を順に登場させる。見た目は globals.css の data-reveal が担う。
 * 属性は画面より下にある場合にだけ付けるので、サーバー出力や非対応環境では何も隠れない。
 */
export function MotionReveal({
  as = 'div',
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { as?: 'div' | 'ul' | 'ol' | 'dl' }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // すでに見えている(または通り過ぎた)内容は隠し直さない
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    node.dataset.reveal = 'pending';
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        node.dataset.reveal = 'shown';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.reveal;
    };
  }, []);

  const Tag = as as 'div';
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} {...props}>
      {children}
    </Tag>
  );
}
