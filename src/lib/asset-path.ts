// next.config.ts からも読み込むため、このファイルではパスエイリアスの import を使わない

/** 空、または先頭に / が1つあり末尾に / がない形にそろえる */
export function normalizeBasePath(raw?: string): string {
  const trimmed = (raw ?? '').trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

/** public/ 配下の絶対パスに basePath を付ける。next/image は unoptimized だと自動で付けない */
export function assetPath(path: string): string {
  const base = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);
  if (!base || path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}
