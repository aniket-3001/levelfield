import { describe, expect, it } from 'vitest';
import { meanDeclaredHours, slackRatio, treatmentFor } from './slack';

describe('slackRatio', () => {
  it.each([
    [4.0, 8, 0.5],
    [5.6, 8, 0.3],
    [6.5, 8, 0.1875],
    [7.0, 8, 0.125],
    [4, 0, 0],
  ])('(%s, %s) -> %s', (m, w, r) => {
    expect(slackRatio(m, w)).toBeCloseTo(r, 10);
  });
  it('returns 0 for non-finite inputs', () => {
    expect(slackRatio(NaN, 8)).toBe(0);
    expect(slackRatio(4, Infinity)).toBe(0);
  });
});

describe('meanDeclaredHours', () => {
  it('is 0 for no pumps', () => {
    expect(meanDeclaredHours([])).toBe(0);
  });
  it('averages declaredHours', () => {
    const p = (h: number) => ({
      id: 'p',
      hp: 5,
      distanceM: 10,
      starter: 'auto' as const,
      declaredHours: h,
    });
    expect(meanDeclaredHours([p(4), p(6)])).toBe(5);
  });
});

describe('treatmentFor', () => {
  it.each([
    [1.38, 0.5, 'schedule'],
    [1.38, 0.3, 'both'],
    [1.38, 0.4, 'schedule'],
    [1.38, 0.25, 'both'],
    [1.12, 0.1875, 'swap'],
    [0.95, 0.5, 'schedule'],
    [0.95, 0.3, 'leave'],
    [0.58, 0.5, 'leave'],
  ])('{%s, %s} -> %s', (peakK, slack, t) => {
    expect(treatmentFor({ peakK, slack })).toBe(t);
  });
});
