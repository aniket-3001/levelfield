import type { Band } from '@levelfield/contracts';
import { loadBand } from '@levelfield/core';

/** Band for a K value; non-finite values read as no load (loadBand throws on them). */
export function safeBand(k: number): Band {
  return loadBand(Number.isFinite(k) ? k : 0);
}

export function percent(k: number): number {
  return Number.isFinite(k) ? Math.round(k * 100) : 0;
}
