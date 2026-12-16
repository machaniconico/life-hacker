/**
 * 記事の slug・手順 ID と、保存データで受け付ける ID の共通制約。
 * 記事検証(src/types/hack.ts)と保存データの検証(src/lib/storage.ts)の両方がここを使う。
 * 片方だけ変えると、記事検証を通った ID が再読み込みで消えるので必ずここで変える。
 */
export const ID_MAX_LENGTH = 100;

/** 保存データで受け付ける形。記事の slug 形式はこの部分集合になる */
export const ID_PATTERN = new RegExp(`^[a-z0-9-]{1,${ID_MAX_LENGTH}}$`);

/** 記事の slug・手順 ID の形。ID_PATTERN と同じ長さ上限を持つ */
export const SLUG_PATTERN = new RegExp(`^(?=.{1,${ID_MAX_LENGTH}}$)[a-z0-9]+(?:-[a-z0-9]+)*$`);
