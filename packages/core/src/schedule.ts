import type { Pump, Transformer } from '@levelfield/contracts';

export interface PumpRun {
  pumpId: string;
  hp: number;
  starter: Pump['starter'];
  /** Minutes after midnight. */
  startMinute: number;
  /** Minutes after midnight, clamped to the end of the supply window. */
  endMinute: number;
  hours: number;
}

/**
 * When each pump runs under the before or after scenario. The window is
 * `K.length` steps long and begins at `windowStartMinute` (08:00 by default).
 * Pumps with a missing, non-finite or empty slot are left out.
 */
export function pumpSchedule(
  t: Transformer,
  which: 'before' | 'after',
  stepMinutes: number,
  windowStartMinute = 480,
): PumpRun[] {
  if (!Number.isFinite(stepMinutes) || stepMinutes <= 0) return [];
  const s = t[which];
  const windowEnd =
    s.K.length > 0 ? windowStartMinute + s.K.length * stepMinutes : Number.POSITIVE_INFINITY;
  const runs: PumpRun[] = [];
  t.pumps.forEach((p, i) => {
    const start = s.startStep[i];
    const dur = s.durationSteps[i];
    if (start === undefined || dur === undefined) return;
    if (!Number.isFinite(start) || !Number.isFinite(dur) || dur <= 0) return;
    const startMinute = windowStartMinute + start * stepMinutes;
    const endMinute = Math.min(startMinute + dur * stepMinutes, windowEnd);
    if (endMinute <= startMinute) return;
    runs.push({
      pumpId: p.id,
      hp: p.hp,
      starter: p.starter,
      startMinute,
      endMinute,
      hours: (endMinute - startMinute) / 60,
    });
  });
  return runs;
}

/** Most pumps running at once, and the first minute that happens. Runs are half-open [start, end). */
export function peakOverlap(runs: PumpRun[]): { count: number; atMinute: number } {
  const events: Array<[number, number]> = [];
  for (const r of runs) {
    events.push([r.startMinute, 1], [r.endMinute, -1]);
  }
  // At equal minutes process ends before starts so touching runs do not overlap.
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let live = 0;
  let best = { count: 0, atMinute: 0 };
  for (const [minute, delta] of events) {
    live += delta;
    if (live > best.count) best = { count: live, atMinute: minute };
  }
  return best;
}
