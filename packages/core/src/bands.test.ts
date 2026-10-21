import { describe, expect, it } from 'vitest';
import { loadBand } from './bands';

describe('loadBand', () => {
  it.each([
    [0.69, 'light'],
    [0.7, 'healthy'],
    [0.89, 'healthy'],
    [0.9, 'busy'],
    [0.99, 'busy'],
    [1.0, 'overloaded'],
    [1.19, 'overloaded'],
    [1.2, 'severe'],
  ])('%s -> %s', (k, band) => {
    expect(loadBand(k)).toBe(band);
  });
  it('throws RangeError on non-finite input', () => {
    expect(() => loadBand(NaN)).toThrow(RangeError);
    expect(() => loadBand(Infinity)).toThrow(RangeError);
  });
});
