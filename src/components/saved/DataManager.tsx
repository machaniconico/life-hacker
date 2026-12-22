'use client';

import { Download, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useUserProgress } from '@/components/UserProgressProvider';
import { buttonDanger, buttonPrimary, buttonSecondary } from '@/components/ui';
import {
  MAX_IMPORT_LENGTH,
  parseImport,
  serializeExport,
  type UserProgressState,
} from '@/lib/storage';
import { summarizeProgress } from '@/lib/progress-summary';
import type { HackSummary } from '@/types/hack';

type Pending = { kind: 'reset' } | { kind: 'import'; state: UserProgressState } | null;

export function DataManager({ hacks }: { hacks: HackSummary[] }) {
  const { state, saveFailed, readFailed, replaceAll, clearAll } = useUserProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  // ファイル読み取りの世代。選び直しや確認欄の操作で進め、古い読み取り結果を捨てる
  const readSeq = useRef(0);
  const resetRef = useRef<HTMLButtonElement>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const incoming = pending?.kind === 'import' ? summarizeProgress(hacks, pending.state) : null;
  const unsaved = saveFailed && message?.tone === 'ok';

  function download() {
    // 記録を読めていない間の状態は空なので、書き出すと空のバックアップになる
    if (readFailed) return;
    const url = URL.createObjectURL(new Blob([serializeExport(state)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `kurashi-chie-progress-${new Date().toLocaleDateString('sv-SE')}.json`;
    anchor.click();
    // 一部のブラウザはクリック直後の解放でダウンロードに失敗する
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ tone: 'ok', text: '記録を書き出しました' });
  }

  async function readFile(event: React.ChangeEvent<HTMLInputElement>) {
    const seq = ++readSeq.current;
    const input = event.target;
    const file = input.files?.[0];
    // 同じファイルをもう一度選べるようにする
    input.value = '';
    if (!file) return;
    setPending(null);
    setMessage(null);
    if (file.size > MAX_IMPORT_LENGTH) {
      setMessage({ tone: 'error', text: 'ファイルが大きすぎます。書き出した JSON を選んでください。' });
      return;
    }
    try {
      const text = await file.text();
      // 後から選んだファイルや確認欄の操作が先に進んでいれば、この結果は使わない
      if (seq !== readSeq.current) return;
      const result = parseImport(text);
      if (result.ok) setPending({ kind: 'import', state: result.state });
      else setMessage({ tone: 'error', text: result.error });
    } catch {
      if (seq !== readSeq.current) return;
      setMessage({ tone: 'error', text: 'ファイルを読み取れませんでした' });
    }
  }

  /** 確認欄を閉じ、開くときに使った操作へフォーカスを戻す */
  function close() {
    readSeq.current++;
    (pending?.kind === 'reset' ? resetRef : fileRef).current?.focus();
    setPending(null);
  }

  function openReset() {
    readSeq.current++;
    setPending({ kind: 'reset' });
  }

  function confirm() {
    if (!pending) return;
    if (pending.kind === 'reset') clearAll();
    else replaceAll(pending.state);
    setMessage({ tone: 'ok', text: pending.kind === 'reset' ? '記録を消去しました' : '記録を読み込みました' });
    close();
  }

  return (
    <section aria-labelledby="data-heading" className="rounded-sm border border-t-[0.375rem] border-line border-t-accent bg-card p-4 shadow-card">
      <h2 id="data-heading" className="font-serif text-xl font-semibold">
        記録の管理
      </h2>
      <div className="mt-4 grid gap-2">
        <button type="button" onClick={download} disabled={readFailed} className={buttonSecondary}>
          <Download aria-hidden="true" className="size-4" />
          JSONで書き出す
        </button>
        <label className={`${buttonSecondary} focus-within:outline-2 focus-within:outline-accent`}>
          <Upload aria-hidden="true" className="size-4" />
          JSONを読み込む
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={readFile} className="sr-only" />
        </label>
        <div className="mt-2 grid border-t border-line pt-4">
          <button ref={resetRef} type="button" onClick={openReset} className={buttonDanger}>
            <Trash2 aria-hidden="true" className="size-4" />
            すべての記録を消去
          </button>
        </div>
      </div>

      {pending ? (
        <div
          role="alertdialog"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-body"
          onKeyDown={(e) => {
            if (e.key === 'Escape') close();
          }}
          className="mt-4 rounded-sm border border-caution p-3"
        >
          <p id="confirm-title" className="font-bold text-caution">
            {pending.kind === 'reset' ? '記録を消去しますか' : '記録を置き換えますか'}
          </p>
          <p id="confirm-body" className="mt-1 text-sm leading-relaxed">
            {incoming
              ? `今の記録は消えて、お気に入り${incoming.bookmarked.length}件、実践済み${incoming.completed.length}件、手順の途中${incoming.inProgress.length}件の内容に置き換わります。`
              : 'お気に入り、実践済み、手順チェックがすべて消え、元に戻せません。先に書き出しておくと復元できます。'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" autoFocus onClick={close} className={buttonSecondary}>
              やめる
            </button>
            <button type="button" onClick={confirm} className={buttonPrimary}>
              {pending.kind === 'reset' ? '消去する' : '置き換える'}
            </button>
          </div>
        </div>
      ) : null}

      <p
        role="status"
        aria-live="polite"
        className={`mt-3 text-sm ${message?.tone === 'error' || unsaved || readFailed ? 'text-caution' : 'text-accent'}`}
      >
        {readFailed
          ? 'ブラウザの記録を読み込めないため、書き出しできません'
          : unsaved
            ? '画面には反映しましたが、ブラウザに保存できませんでした'
            : message?.text}
      </p>
    </section>
  );
}
