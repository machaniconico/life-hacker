import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAllHacks } from '@/lib/hacks';
import { createProgressStore } from '@/lib/progress-store';
import {
  EMPTY_PROGRESS,
  MAX_IMPORT_LENGTH,
  STORAGE_KEY,
  getStepChecks,
  loadProgress,
  parseImport,
  parseProgress,
  saveProgress,
  serializeExport,
  setStepCheck,
  toggleBookmark,
  toggleCompleted,
  type UserProgressState,
} from '@/lib/storage';

const sample: UserProgressState = {
  version: 1,
  bookmarks: ['a'],
  completed: ['b'],
  stepChecks: { c: ['s1', 's2'] },
};

describe('保存と復元', () => {
  it('保存した内容を読み戻せる', () => {
    expect(saveProgress(window.localStorage, sample)).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(loadProgress(window.localStorage)).toEqual(sample);
  });

  it('保存がなければ初期状態', () => {
    expect(loadProgress(window.localStorage)).toEqual(EMPTY_PROGRESS);
  });

  it('書き込みが拒否されたら false を返す', () => {
    const storage = {
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError');
      },
    };
    expect(saveProgress(storage, sample)).toBe(false);
  });

  it.each([
    '{broken',
    '',
    'null',
    '[]',
    '"text"',
    '{"version":2,"bookmarks":["a"],"completed":[],"stepChecks":{}}',
    '{"bookmarks":["a"]}',
  ])('壊れたデータ %j は初期状態に戻す', (raw) => {
    expect(parseProgress(raw)).toEqual(EMPTY_PROGRESS);
  });

  it('一部が壊れていても正しい記録は残す', () => {
    const raw = JSON.stringify({
      version: 1,
      bookmarks: ['a', 1, ''],
      completed: 'broken',
      stepChecks: { x: ['s1', ''], y: null },
    });
    expect(parseProgress(raw)).toEqual({
      version: 1,
      bookmarks: ['a'],
      completed: [],
      stepChecks: { x: ['s1'] },
    });
  });

  it('重複した slug をまとめる', () => {
    const raw = JSON.stringify({ ...sample, bookmarks: ['a', 'a'] });
    expect(parseProgress(raw).bookmarks).toEqual(['a']);
  });
});

describe('操作', () => {
  it('お気に入りと実践済みを切り替える', () => {
    const on = toggleBookmark(EMPTY_PROGRESS, 'x');
    expect(on.bookmarks).toEqual(['x']);
    expect(toggleBookmark(on, 'x').bookmarks).toEqual([]);
    expect(toggleCompleted(EMPTY_PROGRESS, 'x').completed).toEqual(['x']);
    expect(EMPTY_PROGRESS.bookmarks).toEqual([]);
  });

  it('手順チェックがなくなったら記事の項目ごと消す', () => {
    const on = setStepCheck(EMPTY_PROGRESS, 'x', 's1', true);
    expect(getStepChecks(setStepCheck(on, 'x', 's1', true), 'x')).toEqual(['s1']);
    expect(setStepCheck(on, 'x', 's1', false).stepChecks).toEqual({});
  });

  it('組み込みプロパティ名の slug でも空配列を返す', () => {
    expect(getStepChecks(EMPTY_PROGRESS, 'constructor')).toEqual([]);
  });
});

describe('JSON の取り込み', () => {
  it('書き出した内容を取り込める(BOM 付きも可)', () => {
    expect(parseImport(serializeExport(sample))).toEqual({ ok: true, state: sample });
    expect(parseImport(`\uFEFF${serializeExport(sample)}`).ok).toBe(true);
  });

  it.each([
    ['JSON ではない', 'hello', /JSON/],
    ['別の形式', '{"name":"x"}', /形式/],
    ['版が違う', JSON.stringify({ ...sample, version: 9 }), /形式/],
    ['大きすぎる', ' '.repeat(MAX_IMPORT_LENGTH + 1), /大きすぎ/],
  ])('%s場合は理由を返す', (_name, text, message) => {
    const result = parseImport(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(message);
  });
});

describe('部分破損したデータの救出', () => {
  it.each([
    ['stepChecks が欠落', { version: 1, bookmarks: ['72-hour-rule'], completed: [] }],
    ['stepChecks が不正', { version: 1, bookmarks: ['72-hour-rule'], completed: [], stepChecks: 3 }],
    ['completed が欠落', { version: 1, bookmarks: ['72-hour-rule'], stepChecks: {} }],
    ['completed が不正', { version: 1, bookmarks: ['72-hour-rule'], completed: {}, stepChecks: [] }],
  ])('%sしていても読み込みと取り込みの両方で残りを救出する', (_name, data) => {
    const expected = { version: 1, bookmarks: ['72-hour-rule'], completed: [], stepChecks: {} };
    const raw = JSON.stringify(data);
    window.localStorage.setItem(STORAGE_KEY, raw);
    expect(loadProgress(window.localStorage)).toEqual(expected);
    expect(parseImport(raw)).toEqual({ ok: true, state: expected });
  });

  it.each(['{"version":1}', '{"version":1,"bookmarks":"a","completed":null,"stepChecks":[]}'])(
    '救出できる項目がない %j は取り込まない',
    (raw) => {
      expect(parseImport(raw).ok).toBe(false);
    },
  );
});

describe('書き出しと再取り込み', () => {
  const roundTrip = (text: string) => {
    const first = parseImport(text);
    if (!first.ok) throw new Error(first.error);
    const exported = serializeExport(first.state);
    expect(exported.length).toBeLessThanOrEqual(MAX_IMPORT_LENGTH);
    expect(parseImport(exported)).toEqual(first);
    return first.state;
  };

  it('巨大な slug を含む取り込みでも書き出した内容を再び取り込める', () => {
    const text = JSON.stringify({
      version: 1,
      bookmarks: ['72-hour-rule', 'x'.repeat(999_905)],
      completed: [],
      stepChecks: {},
    });
    expect(text.length).toBe(999_981);
    expect(roundTrip(text).bookmarks).toEqual(['72-hour-rule']);
  });

  it('形式外の slug と手順 ID は読み込みでも取り込みでも除く', () => {
    const bad = ['A', 'a_b', 'a b', '日本', 'x'.repeat(101), '__proto__'];
    const raw = JSON.stringify({
      version: 1,
      bookmarks: ['ok', ...bad],
      completed: ['x'.repeat(100)],
      stepChecks: Object.fromEntries([...bad.map((id) => [id, ['s1']]), ['ok', ['s1', ...bad]]]),
    });
    const expected = {
      version: 1,
      bookmarks: ['ok'],
      completed: ['x'.repeat(100)],
      stepChecks: { ok: ['s1'] },
    };
    expect(parseProgress(raw)).toEqual(expected);
    expect(roundTrip(raw)).toEqual(expected);
  });

  it('上限まで詰めた記録も書き出し上限に収まる', () => {
    const ids = (count: number, prefix: string) =>
      Array.from({ length: count }, (_, i) => `${prefix}${i}`.padEnd(100, 'x'));
    const text = JSON.stringify({
      version: 1,
      bookmarks: ids(501, 'b'),
      completed: ids(501, 'c'),
      stepChecks: Object.fromEntries(ids(501, 'h').map((slug) => [slug, ids(13, 's')])),
    });
    // 上限超過分も含む入力そのものは取り込める大きさ
    expect(text.length).toBeLessThanOrEqual(MAX_IMPORT_LENGTH);
    const state = roundTrip(text);
    expect(state.bookmarks).toHaveLength(500);
    expect(state.completed).toHaveLength(500);
    expect(Object.keys(state.stepChecks)).toHaveLength(500);
    expect(Object.values(state.stepChecks).every((list) => list.length === 12)).toBe(true);
    // 超過時は先頭(既存の記録)を残し、超過した末尾を落とす
    expect(state.bookmarks).toEqual(ids(501, 'b').slice(0, 500));
    expect(state.completed).toEqual(ids(501, 'c').slice(0, 500));
    expect(Object.keys(state.stepChecks)).toEqual(ids(501, 'h').slice(0, 500));
    expect(Object.values(state.stepChecks)[0]).toEqual(ids(13, 's').slice(0, 12));
  });

  it('収録している全記事の slug と手順 ID は失われない', () => {
    const hacks = getAllHacks();
    const state: UserProgressState = {
      version: 1,
      bookmarks: hacks.map((hack) => hack.slug),
      completed: hacks.map((hack) => hack.slug),
      stepChecks: Object.fromEntries(hacks.map((hack) => [hack.slug, hack.steps.map((step) => step.id)])),
    };
    expect(parseProgress(serializeExport(state))).toEqual(state);
  });
});

describe('createProgressStore の記録保護', () => {
  const quota = () => {
    throw new DOMException('quota', 'QuotaExceededError');
  };
  const denied = () => {
    throw new DOMException('denied', 'SecurityError');
  };
  const fromOtherTab = (state: UserProgressState) => {
    saveProgress(window.localStorage, state);
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
  };
  afterEach(() => vi.restoreAllMocks());

  it('読み込めない間は既存の記録へ書き込まない', () => {
    saveProgress(window.localStorage, sample);
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    const write = vi.spyOn(Storage.prototype, 'setItem');
    const store = createProgressStore();
    store.getSnapshot();
    store.update((state) => toggleBookmark(state, 'z'));

    expect(write).not.toHaveBeenCalled();
    expect(store.getSaveFailed()).toBe(true);
    expect(store.getSnapshot().bookmarks).toEqual(['z']);
    read.mockRestore();
    expect(loadProgress(window.localStorage)).toEqual(sample);
  });

  it('読み込みが回復したら未保存の操作を既存の記録に重ねて保存する', () => {
    saveProgress(window.localStorage, sample);
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    const store = createProgressStore();
    store.getSnapshot();
    // 画面では未登録に見える 'a' を登録する操作。保存済みの 'a' を外してはいけない
    store.update((state) => toggleBookmark(state, 'a'));
    read.mockRestore();
    store.update((state) => setStepCheck(state, 'c', 's3', true));

    expect(loadProgress(window.localStorage)).toEqual({
      ...sample,
      stepChecks: { c: ['s1', 's2', 's3'] },
    });
    expect(store.getSaveFailed()).toBe(false);
    expect(store.getSnapshot()).toEqual(loadProgress(window.localStorage));
  });

  it('未保存の操作と警告は別タブの storage イベントで消さない', () => {
    saveProgress(window.localStorage, sample);
    const store = createProgressStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.getSnapshot();
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(quota);
    store.update((state) => toggleBookmark(state, 'mine'));
    write.mockRestore();

    fromOtherTab({ ...sample, completed: ['b', 'theirs'] });
    expect(store.getSaveFailed()).toBe(true);
    expect(store.getSnapshot().bookmarks).toEqual(['a', 'mine']);
    expect(store.getSnapshot().completed).toEqual(['b', 'theirs']);
    expect(listener).toHaveBeenCalledTimes(2);

    store.update((state) => toggleCompleted(state, 'last'));
    expect(loadProgress(window.localStorage)).toEqual({
      ...sample,
      bookmarks: ['a', 'mine'],
      completed: ['b', 'theirs', 'last'],
    });
    expect(store.getSaveFailed()).toBe(false);
    unsubscribe();
  });

  it('別タブで全消去されても未保存の追加分は残す', () => {
    saveProgress(window.localStorage, sample);
    const store = createProgressStore();
    const unsubscribe = store.subscribe(() => {});
    store.getSnapshot();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(quota);
    store.update((state) => toggleBookmark(state, 'mine'));

    window.localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
    expect(store.getSaveFailed()).toBe(true);
    expect(store.getSnapshot()).toEqual({ ...EMPTY_PROGRESS, bookmarks: ['mine'] });
    unsubscribe();
  });

  it('読み込めない間に確定した全消去は、回復後の保存にも反映する', () => {
    saveProgress(window.localStorage, sample);
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    const store = createProgressStore();
    store.getSnapshot();
    store.replace(EMPTY_PROGRESS);
    read.mockRestore();
    expect(loadProgress(window.localStorage)).toEqual(sample);

    store.update((state) => toggleBookmark(state, 'new'));
    expect(loadProgress(window.localStorage)).toEqual({ ...EMPTY_PROGRESS, bookmarks: ['new'] });
  });
});

describe('createProgressStore', () => {
  it('同じ保存内容には同じ参照を返す', () => {
    saveProgress(window.localStorage, sample);
    const store = createProgressStore();
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it('別タブの変更を storage イベントで通知し、購読解除後は通知しない', () => {
    const store = createProgressStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    saveProgress(window.localStorage, sample);
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toEqual(sample);

    window.dispatchEvent(new StorageEvent('storage', { key: 'other' }));
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('更新は別タブが書いた最新の内容に重ねる', () => {
    const store = createProgressStore();
    store.getSnapshot();
    saveProgress(window.localStorage, sample);
    store.update((state) => toggleBookmark(state, 'z'));
    expect(loadProgress(window.localStorage)).toEqual({ ...sample, bookmarks: ['a', 'z'] });
  });

  it('保存できなくても表示中の操作結果は保持する', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError');
    });
    const store = createProgressStore();
    store.update((state) => toggleBookmark(state, 'x'));
    store.update((state) => toggleBookmark(state, 'y'));
    expect(store.getSnapshot().bookmarks).toEqual(['x', 'y']);
    expect(store.getSaveFailed()).toBe(true);
    spy.mockRestore();
  });
});

describe('初回の読み込みに失敗した場合', () => {
  afterEach(() => vi.restoreAllMocks());

  it('最初の getItem が SecurityError なら直ちに読み込み失敗を示し、回復したら解除する', () => {
    saveProgress(window.localStorage, sample);
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const store = createProgressStore();
    expect(store.getReadFailed()).toBe(true);
    // 表示は空だが、既存の記録は消さない
    expect(store.getSnapshot()).toEqual(EMPTY_PROGRESS);
    expect(store.getReadFailed()).toBe(true);

    read.mockRestore();
    expect(store.getSnapshot()).toEqual(sample);
    expect(store.getReadFailed()).toBe(false);
  });

  it('読み込めない間の未保存の操作は、回復後に保存済みの記録へ重ね直してから失敗表示を解除する', () => {
    const stored = '{"version":1,"bookmarks":["72-hour-rule"],"completed":[],"stepChecks":{}}';
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const store = createProgressStore();
    store.getSnapshot();
    expect(store.getReadFailed()).toBe(true);
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));

    read.mockImplementation((key) => (key === STORAGE_KEY ? stored : null));
    expect(store.getReadFailed()).toBe(false);
    const exported = JSON.parse(serializeExport(store.getSnapshot())) as UserProgressState;
    expect(exported.bookmarks).toEqual(['72-hour-rule', 'frozen-rice-wrap']);
    // 回復しただけでは保存しない。未保存の操作は残す
    expect(store.getSaveFailed()).toBe(true);
  });

  it('getReadFailed を経ずに getSnapshot しても回復後は重ね直した記録を返す', () => {
    const stored = '{"version":1,"bookmarks":["72-hour-rule"],"completed":[],"stepChecks":{}}';
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const store = createProgressStore();
    store.getSnapshot();
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));
    expect(store.getSnapshot().bookmarks).toEqual(['frozen-rice-wrap']);

    read.mockImplementation((key) => (key === STORAGE_KEY ? stored : null));
    expect(store.getSnapshot().bookmarks).toEqual(['72-hour-rule', 'frozen-rice-wrap']);
    expect(store.getReadFailed()).toBe(false);
  });

  it('一度読めた後に読み込めなくなり、その間の別タブの追加と自タブの追加は回復後に両方残す', () => {
    const store = createProgressStore();
    expect(store.getSnapshot()).toEqual(EMPTY_PROGRESS);
    expect(store.getReadFailed()).toBe(false);

    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    // 別タブで保存される(このタブからは読めない)
    saveProgress(window.localStorage, { ...EMPTY_PROGRESS, bookmarks: ['72-hour-rule'] });
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));
    expect(store.getSaveFailed()).toBe(true);

    read.mockRestore();
    const exported = JSON.parse(serializeExport(store.getSnapshot())) as UserProgressState;
    expect(store.getReadFailed()).toBe(false);
    expect(exported.bookmarks).toEqual(['72-hour-rule', 'frozen-rice-wrap']);
  });

  it('一度読めた後は読み込み失敗を示さない', () => {
    saveProgress(window.localStorage, sample);
    const store = createProgressStore();
    expect(store.getSnapshot()).toEqual(sample);
    expect(store.getReadFailed()).toBe(false);
  });
});

describe('件数上限での既存記録の保護', () => {
  const full = ['72-hour-rule', ...Array.from({ length: 499 }, (_, i) => `x${i}`)];
  const fullState: UserProgressState = { version: 1, bookmarks: full, completed: full, stepChecks: {} };
  afterEach(() => vi.restoreAllMocks());

  it('上限に達した一覧へは追加せず、既存の項目を1件も消さない', () => {
    expect(full).toHaveLength(500);
    expect(toggleBookmark(fullState, 'frozen-rice-wrap')).toBe(fullState);
    expect(toggleCompleted(fullState, 'frozen-rice-wrap')).toBe(fullState);
    // 含まれている項目の解除はできる
    expect(toggleBookmark(fullState, '72-hour-rule').bookmarks).toHaveLength(499);
  });

  it('手順チェックも上限に達していれば追加しない', () => {
    const steps = Array.from({ length: 12 }, (_, i) => `s${i}`);
    const withSteps: UserProgressState = { ...EMPTY_PROGRESS, stepChecks: { rice: steps } };
    expect(setStepCheck(withSteps, 'rice', 'extra', true)).toBe(withSteps);
    const manyHacks: UserProgressState = {
      ...EMPTY_PROGRESS,
      stepChecks: Object.fromEntries(full.map((slug) => [slug, ['s1']])),
    };
    expect(setStepCheck(manyHacks, 'frozen-rice-wrap', 's1', true)).toBe(manyHacks);
    expect(setStepCheck(manyHacks, '72-hour-rule', 's2', true).stepChecks['72-hour-rule']).toEqual(['s1', 's2']);
  });

  it('500件の取り込み後に追加しても、再読み込みと書き出しで既存の項目が消えない', () => {
    const imported = parseImport(JSON.stringify(fullState));
    if (!imported.ok) throw new Error(imported.error);
    const store = createProgressStore();
    store.replace(imported.state);
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));

    const reloaded = loadProgress(window.localStorage);
    expect(reloaded.bookmarks).toEqual(full);
    expect(parseImport(serializeExport(reloaded))).toEqual({ ok: true, state: reloaded });
    expect(createProgressStore().getSnapshot().bookmarks).toContain('72-hour-rule');
  });

  it('上限を超える状態は保存せず false を返し、ストアは保存失敗を示す', () => {
    const over = { ...fullState, bookmarks: [...full, 'frozen-rice-wrap'] };
    const write = vi.spyOn(Storage.prototype, 'setItem');
    expect(saveProgress(window.localStorage, over)).toBe(false);
    expect(write).not.toHaveBeenCalled();

    // 別タブで上限まで埋まった後に、画面上の追加を重ねた場合
    saveProgress(window.localStorage, { ...fullState, bookmarks: full.slice(0, 499) });
    const store = createProgressStore();
    store.getSnapshot();
    saveProgress(window.localStorage, fullState);
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));
    expect(store.getSaveFailed()).toBe(true);
    expect(loadProgress(window.localStorage).bookmarks).toEqual(full);
  });

  it('別タブで500件に達した後に追加しても、表示と書き出しで先頭の既存記録を落とさない', () => {
    const shown499 = { ...fullState, bookmarks: full.slice(0, 499), completed: [] };
    saveProgress(window.localStorage, shown499);
    const store = createProgressStore();
    const unsubscribe = store.subscribe(() => {});
    expect(store.getSnapshot().bookmarks).toHaveLength(499);
    expect(store.getSnapshot().bookmarks[0]).toBe('72-hour-rule');

    // 別タブが500件目を書き込む
    const other = { ...shown499, bookmarks: full };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    store.update((state) => toggleBookmark(state, 'frozen-rice-wrap'));

    const snapshot = store.getSnapshot();
    expect(snapshot.bookmarks).toEqual(full);
    expect(snapshot.bookmarks).not.toContain('frozen-rice-wrap');
    const exported = JSON.parse(serializeExport(snapshot)) as UserProgressState;
    expect(exported.bookmarks).toEqual(full);
    expect(exported.bookmarks).toContain('72-hour-rule');
    expect(loadProgress(window.localStorage).bookmarks).toEqual(full);
    // 追加できなかったことは保存失敗として示す
    expect(store.getSaveFailed()).toBe(true);
    unsubscribe();
  });

  it('読み込みと書き出しの上限処理は先頭(既存の記録)を残す', () => {
    const over = { ...EMPTY_PROGRESS, bookmarks: [...full, 'frozen-rice-wrap'] };
    expect(parseProgress(JSON.stringify(over)).bookmarks).toEqual(full);
    const exported = JSON.parse(serializeExport(over)) as UserProgressState;
    expect(exported.bookmarks).toEqual(full);
    expect(exported.bookmarks[0]).toBe('72-hour-rule');
  });

  it('形式外の ID を含む状態は保存しない', () => {
    expect(saveProgress(window.localStorage, { ...EMPTY_PROGRESS, bookmarks: ['x'.repeat(101)] })).toBe(false);
    expect(saveProgress(window.localStorage, { ...EMPTY_PROGRESS, bookmarks: ['x'.repeat(100)] })).toBe(true);
  });
});
