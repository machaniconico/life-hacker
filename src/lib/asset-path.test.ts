// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { assetPath, normalizeBasePath } from '@/lib/asset-path';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('normalizeBasePath', () => {
  it.each([
    [undefined, ''],
    ['', ''],
    ['   ', ''],
    ['/', ''],
    ['//', ''],
    ['/life-hacker', '/life-hacker'],
    ['/life-hacker/', '/life-hacker'],
    ['life-hacker', '/life-hacker'],
    ['  /life-hacker//  ', '/life-hacker'],
    ['//life-hacker', '/life-hacker'],
  ])('%j は %j になる', (raw, expected) => {
    expect(normalizeBasePath(raw)).toBe(expected);
  });
});

describe('assetPath', () => {
  it.each(['', '/'])('basePath が %j なら元のパスを返す', (base) => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', base);
    expect(assetPath('/images/a.jpg')).toBe('/images/a.jpg');
  });

  it.each(['/life-hacker', '/life-hacker/'])('basePath が %j なら一度だけ付ける', (base) => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', base);
    expect(assetPath('/images/a.jpg')).toBe('/life-hacker/images/a.jpg');
  });

  it('付与済みのパスに二重で付けない', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/life-hacker');
    expect(assetPath(assetPath('/images/a.jpg'))).toBe('/life-hacker/images/a.jpg');
  });

  it('名前の先頭が同じだけの別パスには付ける', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/life-hacker');
    expect(assetPath('/life-hacker-old/a.jpg')).toBe('/life-hacker/life-hacker-old/a.jpg');
  });
});
