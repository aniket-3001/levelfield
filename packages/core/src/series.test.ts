import { describe, expect, it } from 'vitest';
import { hoursOver, peakK } from './series';

const sc = (K: number[]) => ({ K, startStep: [], durationSteps: [] });

describe('series', () => {
  it('peakK is 0 for empty and all-zero K', () => {
    expect(peakK(sc([]))).toBe(0);
    expect(peakK(sc([0, 0, 0]))).toBe(0);
  });
  it('peakK returns the maximum', () => {
    expect(peakK(sc([0.2, 1.38, 0.9]))).toBe(1.38);
  });
  it('hoursOver counts steps with K strictly above 1.0', () => {
    expect(hoursOver(sc([0.5, 1.0, 1.1, 1.3]), 30)).toBe(1);
    expect(hoursOver(sc([]), 30)).toBe(0);
  });
});
