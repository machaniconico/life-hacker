// @vitest-environment node
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '@/types/hack';

const css = fs.readFileSync('src/app/globals.css', 'utf8');

function capture(source: string, pattern: RegExp): string {
  const found = source.match(pattern)?.[1];
  if (!found) throw new Error(`globals.css に ${pattern} がない`);
  return found;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const token = (name: string) => capture(css, new RegExp(`--color-${name}: (#[0-9a-f]{6});`));

describe('配色のコントラスト', () => {
  it.each(CATEGORY_IDS)('%s の索引色は白抜き・白地・淡地で 4.5:1 以上', (id) => {
    const main = capture(css, new RegExp(`--cat-${id}: (#[0-9a-f]{6});`));
    const block = capture(css, new RegExp(`\\[data-category='${id}'\\] \\{([^}]*)\\}`));
    const tint = capture(block, /--cat-tint: (#[0-9a-f]{6});/);
    for (const background of ['#ffffff', token('paper'), tint]) {
      expect(contrast(main, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each([
    ['accent', 'paper'],
    ['accent', 'subsurface'],
    ['muted', 'subsurface'],
    ['shu-deep', 'paper'],
    ['caution', 'caution-tint'],
    ['footer-ink', 'footer'],
    ['footer-muted', 'footer'],
    ['gold-light', 'footer'],
  ])('%s の文字は %s の上で 4.5:1 以上', (foreground, background) => {
    expect(contrast(token(foreground), token(background))).toBeGreaterThanOrEqual(4.5);
  });
});
