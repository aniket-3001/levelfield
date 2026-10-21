import { describe, expect, it } from 'vitest';
import { verdictFor } from './verdict';

describe('verdictFor', () => {
  it('non-finite peakK is not_sure/no_reading', () => {
    expect(verdictFor({ peakK: NaN, stale: false })).toEqual({
      kind: 'not_sure',
      reasons: ['no_reading'],
    });
  });
  it('stale wins even for low peakK', () => {
    expect(verdictFor({ peakK: 0.3, stale: true })).toEqual({
      kind: 'not_sure',
      reasons: ['stale_data'],
    });
  });
  it.each([
    [1.0, 'overloaded', 'above_rating'],
    [0.9, 'spiky', 'near_rating'],
    [0.89, 'flat', 'even_load'],
  ])('%s', (peakK, kind, reason) => {
    expect(verdictFor({ peakK, stale: false })).toEqual({ kind, reasons: [reason] });
  });
});
