import { describe, expect, it } from 'vitest';
import { filterTsuboPoints, TSUBO_CONCERNS, TSUBO_POINTS } from './tsubo';

describe('ツボ図鑑', () => {
  it('固有のIDと01から10までの通し番号を持つ', () => {
    expect(TSUBO_POINTS).toHaveLength(10);
    expect(new Set(TSUBO_POINTS.map((p) => p.id)).size).toBe(10);
    expect(TSUBO_POINTS.map((p) => p.indexLabel)).toEqual(
      ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'],
    );
  });

  it('全件に位置、働き、押し方、注意点がある', () => {
    for (const point of TSUBO_POINTS) {
      for (const key of ['locationGuide', 'benefits', 'pressMethod', 'caution'] as const) {
        expect(point[key].trim()).not.toBe('');
      }
    }
  });

  it('最小図幅280pxでも44pxの番号ボタンが重ならない', () => {
    const scale = 280 / 320;
    TSUBO_POINTS.forEach(({ pin }, i) => {
      for (const { pin: other } of TSUBO_POINTS.slice(i + 1)) {
        expect(Math.max(Math.abs(pin.x - other.x), Math.abs(pin.y - other.y)) * scale).toBeGreaterThanOrEqual(44);
      }
    });
  });

  it('指定なし、片方のみ、両方指定、該当なしを区別する', () => {
    expect(filterTsuboPoints('all', 'all')).toEqual(TSUBO_POINTS);
    expect(filterTsuboPoints('hand', 'all').map((p) => p.name)).toEqual(['合谷', '労宮', '内関']);
    for (const concern of TSUBO_CONCERNS) {
      expect(filterTsuboPoints('all', concern).length).toBeGreaterThan(0);
    }
    expect(filterTsuboPoints('head', '目の疲れ').map((p) => p.name)).toEqual(['睛明', '風池']);
    expect(filterTsuboPoints('foot', '目の疲れ')).toEqual([]);
  });
});
