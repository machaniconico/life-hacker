import {
  EMPTY_PROGRESS,
  MAX_CHECKED_HACKS,
  MAX_CHECKED_STEPS,
  MAX_IDS,
  STORAGE_KEY,
  getStepChecks,
  parseProgress,
  resetStepChecks,
  saveProgress,
  type UserProgressState,
} from '@/lib/storage';

export interface ProgressStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): UserProgressState;
  getServerSnapshot(): UserProgressState;
  update(change: (state: UserProgressState) => UserProgressState): void;
  /** 取り込みと全消去。今の記録を引き継がずに置き換える */
  replace(next: UserProgressState): void;
  /** 保存できていない操作がある場合 true */
  getSaveFailed(): boolean;
  /** 保存内容を一度も読めていない場合 true。この間の状態は空で、書き出すと空のバックアップになる */
  getReadFailed(): boolean;
}

/** refuse は上限のために追加できなかった項目があったときに呼ぶ */
type Operation = (state: UserProgressState, refuse: () => void) => UserProgressState;

/**
 * 上限を超える追加は重ねない。別タブで上限まで埋まった一覧に追加すると、
 * 保存や書き出しの際に既存の記録が切り捨てられるため。
 */
function diffList(before: string[], after: string[], max: number) {
  const added = after.filter((id) => !before.includes(id));
  const removed = before.filter((id) => !after.includes(id));
  return (list: string[], refuse: () => void) => {
    const kept = list.filter((id) => !removed.includes(id));
    const adding = added.filter((id) => !list.includes(id));
    const room = Math.max(0, max - kept.length);
    if (adding.length > room) refuse();
    return [...kept, ...adding.slice(0, room)];
  };
}

/**
 * 画面で見えていた状態からの増減だけを取り出す。
 * トグルをそのまま再実行すると、画面に出ていなかった既存の記録を反転させてしまう。
 */
function toOperation(before: UserProgressState, after: UserProgressState): Operation {
  const bookmarks = diffList(before.bookmarks, after.bookmarks, MAX_IDS);
  const completed = diffList(before.completed, after.completed, MAX_IDS);
  const slugs = [...new Set([...Object.keys(before.stepChecks), ...Object.keys(after.stepChecks)])];
  const checks = slugs.map(
    (slug) =>
      [slug, diffList(getStepChecks(before, slug), getStepChecks(after, slug), MAX_CHECKED_STEPS)] as const,
  );
  return (state, refuse) =>
    checks.reduce<UserProgressState>(
      (next, [slug, apply]) => {
        const ids = apply(getStepChecks(next, slug), refuse);
        if (ids.length === 0) return resetStepChecks(next, slug);
        // 記事の数が上限に達していれば、新しい記事のチェックは重ねない
        if (!Object.hasOwn(next.stepChecks, slug) && Object.keys(next.stepChecks).length >= MAX_CHECKED_HACKS) {
          refuse();
          return next;
        }
        return { ...next, stepChecks: { ...next.stepChecks, [slug]: ids } };
      },
      {
        ...state,
        bookmarks: bookmarks(state.bookmarks, refuse),
        completed: completed(state.completed, refuse),
      },
    );
}

/** localStorage を正とする外部ストア。useSyncExternalStore から利用する。 */
export function createProgressStore(): ProgressStore {
  const listeners = new Set<() => void>();
  let lastRaw: string | null = null;
  let cached = EMPTY_PROGRESS;
  // 保存内容を一度でも読めたか。読めるまでは cached が実際の記録を表さない
  let loaded = false;
  // 直前の読み込みに失敗したか。読めた後でも途中から読めなくなることがある
  let readFailed = false;
  // 保存できていない操作。保存に成功するまで、読み直した記録の上に重ねて表示する
  let pending: Operation[] = [];
  let view: UserProgressState | null = null;
  // 最後に画面へ返した状態。操作の意図はこれを基準に解釈する
  let shown: UserProgressState | null = null;
  // 直前に重ねた操作のうち、上限のために反映できなかった追加があるか
  let refused = false;

  const emit = () => listeners.forEach((listener) => listener());
  const overlay = () => {
    refused = false;
    return pending.reduce(
      (state, apply) =>
        apply(state, () => {
          refused = true;
        }),
      cached,
    );
  };

  /** 保存内容を読み直す。読めなければ false を返し、直前の内容を残す。 */
  function read(): boolean {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      readFailed = true;
      return false;
    }
    const recovered = !loaded || readFailed;
    loaded = true;
    readFailed = false;
    if (raw !== lastRaw) {
      lastRaw = raw;
      cached = parseProgress(raw);
    }
    // 読めない間の操作は古い(または空の)状態に重ねていた。回復したら最新の保存済みの記録の上に重ね直す
    if (recovered && pending.length > 0) view = overlay();
    return true;
  }

  function getSnapshot(): UserProgressState {
    // 読めていない間は、未保存の操作があっても読み直しを試みる
    if (!view || !loaded || readFailed) read();
    shown = view ?? cached;
    return shown;
  }

  /** 読めない間は、知らない記録を上書きしないように書き込まない */
  function persist() {
    const readable = read();
    const next = overlay();
    let saved = false;
    if (readable) {
      try {
        saved = saveProgress(window.localStorage, next);
      } catch {
        saved = false;
      }
    }
    if (saved) {
      pending = [];
      view = null;
      cached = next;
      lastRaw = JSON.stringify(next);
    } else {
      view = next;
    }
    shown = next;
    emit();
  }

  function onStorage(event: StorageEvent) {
    // key === null は別タブでの localStorage.clear()
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    // 未保存の操作は捨てずに、別タブの内容の上へ重ね直す
    if (pending.length > 0) {
      read();
      view = overlay();
    }
    emit();
  }

  return {
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', onStorage);
      };
    },
    getSnapshot,
    getServerSnapshot: () => EMPTY_PROGRESS,
    update(change) {
      const before = shown ?? getSnapshot();
      pending.push(toOperation(before, change(before)));
      persist();
    },
    replace(next) {
      pending = [() => next];
      persist();
    },
    getSaveFailed: () => pending.length > 0 || refused,
    getReadFailed() {
      if (!loaded) read();
      return !loaded;
    },
  };
}
