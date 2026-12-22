'use client';

import { Link2, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookmarkToggle, CompletedToggle } from '@/components/hacks/ProgressToggles';
import { buttonSecondary } from '@/components/ui';

export function ArticleActions({ slug, title }: { slug: string; title: string }) {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function copyUrl() {
    let message = 'URLをコピーしました';
    try {
      // クエリやハッシュは共有しない
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
    } catch {
      message = 'コピーできませんでした。アドレス欄のURLをコピーしてください';
    }
    setToast({ message, id: Date.now() });
  }

  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <BookmarkToggle slug={slug} title={title} />
      <CompletedToggle slug={slug} title={title} />
      <button type="button" onClick={copyUrl} className={buttonSecondary}>
        <Link2 aria-hidden="true" className="size-4" />
        URLをコピー
      </button>
      <button type="button" onClick={() => window.print()} className={buttonSecondary}>
        <Printer aria-hidden="true" className="size-4" />
        印刷
      </button>
      <div role="status" aria-live="polite" className="enter-stagger fixed inset-x-4 bottom-4 z-50 flex justify-center">
        {toast ? (
          <p className="rounded-sm bg-ink px-4 py-3 text-sm text-white">{toast.message}</p>
        ) : null}
      </div>
    </div>
  );
}
