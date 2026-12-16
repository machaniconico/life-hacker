'use client';

import { TriangleAlert } from 'lucide-react';
import { useUserProgress } from '@/components/UserProgressProvider';

export function SaveWarning() {
  const { saveFailed, readFailed } = useUserProgress();
  return (
    <div role="alert" className="print:hidden">
      {saveFailed || readFailed ? (
        <p className="flex items-center justify-center gap-2 bg-caution px-4 py-2 text-sm text-white">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {readFailed
            ? 'ブラウザの記録を読み込めません。表示中の記録は保存済みの内容と異なり、書き出しもできません。'
            : 'ブラウザに保存できません。このページを閉じると記録が失われます。'}
        </p>
      ) : null}
    </div>
  );
}
