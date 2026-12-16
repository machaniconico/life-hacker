// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const files = ['content', 'src']
  .flatMap((dir) =>
    fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((f) => path.join(dir, f)),
  )
  .filter((file) => /\.(md|ts|tsx|css|svg)$/.test(file));

describe('表記ルール', () => {
  it.each(files.filter((file) => file.endsWith('.tsx')))('%s は角丸とテーマの固定を守る', (file) => {
    const text = fs.readFileSync(file, 'utf8');
    expect(text).not.toMatch(/\brounded-(?:none|md|lg|xl|2xl|3xl|full)\b/);
    expect(text).not.toMatch(/\bdark:/);
  });

  it('検査対象がある', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  it.each(files)('%s に長いダッシュと絵文字がない', (file) => {
    const text = fs.readFileSync(file, 'utf8');
    expect(text).not.toMatch(/[\u2014\u2015]/);
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
