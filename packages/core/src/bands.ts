import type { Band } from '@levelfield/contracts';

export function loadBand(k: number): Band {
  if (!Number.isFinite(k)) throw new RangeError(`loadBand: K must be finite, got ${k}`);
  if (k < 0.7) return 'light';
  if (k < 0.9) return 'healthy';
  if (k < 1.0) return 'busy';
  if (k < 1.2) return 'overloaded';
  return 'severe';
}
