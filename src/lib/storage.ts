import { ID_PATTERN } from '@/lib/id';

export const STORAGE_KEY = 'kurashi-chie:progress:v1';
/** 取り込みファイルの上限。通常の記録は数KBに収まる。 */
export const MAX_IMPORT_LENGTH = 1_000_000;

export interface UserProgressState {
  version: 1;
  bookmarks: string[];
  completed: string[];
  stepChecks: Record<string, string[]>;
}

export const EMPTY_PROGRESS: UserProgressState = Object.freeze({
  version: 1,
  bookmarks: [],
  completed: [],
  stepChecks: {},
}) as UserProgressState;

/**
 * 読み込みと取り込みで受け付ける ID の形と件数の上限。
 * 上限まで詰めても整形した書き出しは約83万文字で、MAX_IMPORT_LENGTH に必ず収まる。
 * 値を増やすときはこの関係を保つこと(storage.test.ts が検査する)。
 */
export const MAX_IDS = 500;
export const MAX_CHECKED_HACKS = 500;
/** 記事の手順は最大5件 */
export const MAX_CHECKED_STEPS = 12;

const isId = (value: unknown): value is string => typeof value === 'string' && ID_PATTERN.test(value);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isSavedData = (value: unknown): value is Record<string, unknown> => isRecord(value) && value.version === 1;

// 上限を超えたら先頭(既存の記録)を残す。末尾を残すと、超過分の追加と引き換えに既存の記録が黙って消える
const idsFrom = (value: unknown, max = MAX_IDS) =>
  Array.isArray(value) ? [...new Set(value.filter(isId))].slice(0, max) : [];

function checksFrom(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) return {};
  const entries = Object.entries(value)
    .filter(([slug]) => isId(slug))
    .map(([slug, ids]) => [slug, idsFrom(ids, MAX_CHECKED_STEPS)] as const)
    .filter(([, ids]) => ids.length > 0);
  return Object.fromEntries(entries.slice(0, MAX_CHECKED_HACKS));
}

/** フィールドごとに検証し、壊れた項目だけを空にする */
function sanitize(data: { bookmarks?: unknown; completed?: unknown; stepChecks?: unknown }): UserProgressState {
  return {
    version: 1,
    bookmarks: idsFrom(data.bookmarks),
    completed: idsFrom(data.completed),
    stepChecks: checksFrom(data.stepChecks),
  };
}

/**
 * 保存データを読み解く。JSON や版が壊れていれば初期状態を返す。
 * 一部だけが壊れている場合は、次の保存で記録を失わないように正しい部分を残す。
 */
export function parseProgress(raw: string | null): UserProgressState {
  if (raw === null) return EMPTY_PROGRESS;
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return EMPTY_PROGRESS;
  }
  return isSavedData(json) ? sanitize(json) : EMPTY_PROGRESS;
}

export function loadProgress(storage: Pick<Storage, 'getItem'>): UserProgressState {
  return parseProgress(storage.getItem(STORAGE_KEY));
}

const isIdList = (list: unknown, max: number): list is string[] =>
  Array.isArray(list) && list.length <= max && list.every(isId) && new Set(list).size === list.length;

/**
 * 読み込み時の検証で1件も落ちない状態か。
 * 上限超過や形式外の ID を保存すると、次の読み込みで既存の記録が黙って消えるため保存前に確かめる。
 */
export function isStorable(state: UserProgressState): boolean {
  if (!isIdList(state.bookmarks, MAX_IDS) || !isIdList(state.completed, MAX_IDS)) return false;
  const entries = Object.entries(state.stepChecks);
  return (
    entries.length <= MAX_CHECKED_HACKS &&
    entries.every(([slug, ids]) => isId(slug) && ids.length > 0 && isIdList(ids, MAX_CHECKED_STEPS))
  );
}

/** 保存できたら true。読み込みで欠ける状態(上限超過など)は書き込まずに false を返す */
export function saveProgress(storage: Pick<Storage, 'setItem'>, state: UserProgressState): boolean {
  if (!isStorable(state)) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function serializeExport(state: UserProgressState): string {
  return JSON.stringify(sanitize(state), null, 2);
}

export type ImportResult = { ok: true; state: UserProgressState } | { ok: false; error: string };

export function parseImport(text: string): ImportResult {
  if (text.length > MAX_IMPORT_LENGTH) {
    return { ok: false, error: 'ファイルが大きすぎます。書き出した JSON を選んでください。' };
  }
  let json: unknown;
  try {
    // メモ帳などで保存し直した場合の BOM を取り除く
    json = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    return { ok: false, error: 'JSON として読み込めませんでした。ファイルを確認してください。' };
  }
  // 一部の破損は読み込みと同じく救出する。記録の項目が1つもないファイルは受け付けない
  if (
    !isSavedData(json) ||
    !(Array.isArray(json.bookmarks) || Array.isArray(json.completed) || isRecord(json.stepChecks))
  ) {
    return { ok: false, error: 'HACK NOTEの記録ではないか、形式が壊れています。' };
  }
  return { ok: true, state: sanitize(json) };
}

/**
 * 上限に達した一覧へは追加しない(元の配列をそのまま返す)。
 * 追加して古い側を切り捨てると、既存の記録が黙って消えるため。
 */
function toggleIn(list: string[], value: string, max: number, on = !list.includes(value)): string[] {
  if (on && !list.includes(value) && list.length >= max) return list;
  const without = list.filter((item) => item !== value);
  return on ? [...without, value] : without;
}

export function toggleBookmark(state: UserProgressState, slug: string): UserProgressState {
  const bookmarks = toggleIn(state.bookmarks, slug, MAX_IDS);
  return bookmarks === state.bookmarks ? state : { ...state, bookmarks };
}

export function toggleCompleted(state: UserProgressState, slug: string): UserProgressState {
  const completed = toggleIn(state.completed, slug, MAX_IDS);
  return completed === state.completed ? state : { ...state, completed };
}

export function getStepChecks(state: UserProgressState, slug: string): string[] {
  return Object.hasOwn(state.stepChecks, slug) ? state.stepChecks[slug] : [];
}

export function setStepCheck(
  state: UserProgressState,
  slug: string,
  stepId: string,
  checked: boolean,
): UserProgressState {
  const current = getStepChecks(state, slug);
  // 記事の数の上限に達していれば、新しい記事のチェックは追加しない
  if (checked && current.length === 0 && Object.keys(state.stepChecks).length >= MAX_CHECKED_HACKS) return state;
  const next = toggleIn(current, stepId, MAX_CHECKED_STEPS, checked);
  if (next === current) return state;
  if (next.length === 0) return resetStepChecks(state, slug);
  return { ...state, stepChecks: { ...state.stepChecks, [slug]: next } };
}

export function resetStepChecks(state: UserProgressState, slug: string): UserProgressState {
  const stepChecks = { ...state.stepChecks };
  delete stepChecks[slug];
  return { ...state, stepChecks };
}
