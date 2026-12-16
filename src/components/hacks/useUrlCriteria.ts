'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { parseCriteria, serializeCriteria, type FilterCriteria } from '@/lib/filter';

/** 並び順や未知のパラメータの違いを除いて比べられる形にする */
const normalize = (query: string) => serializeCriteria(parseCriteria(new URLSearchParams(query)));

/**
 * 絞り込み条件と URL クエリの双方向同期。
 * 入力欄は手元の state を表示し、URL の反映遅れで IME 入力が巻き戻らないようにする。
 */
export function useUrlCriteria() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const [criteria, setCriteria] = useState(() => parseCriteria(searchParams));

  // ヘッダーのリンクなど、外からの遷移を取り込む。
  // 自分で書き込んだ値はアドレス欄に即時反映されるため、遅れて届く通知は一致判定で無視できる。
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- アドレス欄(外部の状態)との同期
    setCriteria((current) => {
      const own = serializeCriteria(current);
      const address = window.location.search.slice(1);
      // アドレス欄の書き込みがブラウザに拒否された場合は、通知された値が手元と一致する
      if (normalize(address) === own || normalize(query) === own) return current;
      return parseCriteria(new URLSearchParams(address));
    });
  }, [query]);

  function update(patch: Partial<FilterCriteria>) {
    const next = { ...criteria, ...patch };
    setCriteria(next);
    const search = serializeCriteria(next);
    const { pathname } = window.location;
    try {
      window.history.replaceState(null, '', search ? `${pathname}?${search}` : pathname);
    } catch {
      // 短時間の連続書き込みを制限するブラウザがある。次の入力で追いつく。
    }
  }

  return [criteria, update] as const;
}
