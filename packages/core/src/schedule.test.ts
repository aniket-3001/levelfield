import type { Transformer } from '@levelfield/contracts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Fleet } from '@levelfield/contracts';
import { describe, expect, it } from 'vitest';
import { peakOverlap, pumpSchedule } from './schedule';

const prov = {
  mode: 'simulated' as const,
  source: 'test',
  observedAt: '2026-10-21T08:00:00Z',
  fetchedAt: '2026-10-21T08:00:00Z',
};
const pump = (id: string, hp: number, starter: 'auto' | 'gsm' | 'manual') => ({
  id,
  hp,
  distanceM: 100,
  starter,
  declaredHours: 2,
});

function tr(before: [number[], number[]], after: [number[], number[]]): Transformer {
  return {
    id: 't',
    name: 'T',
    village: 'V',
    ratingKva: 63,
    metered: true,
    pumps: [pump('p1', 5, 'auto'), pump('p2', 7.5, 'manual')],
    meanHoursPerDay: 2,
    before: { K: [], startStep: before[0], durationSteps: before[1] },
    after: { K: [], startStep: after[0], durationSteps: after[1] },
    provenance: prov,
  };
}

describe('pumpSchedule', () => {
  const t = tr(
    [
      [0, 6],
      [12, 12],
    ],
    [
      [0, 12],
      [12, 12],
    ],
  );

  it('converts steps to minutes from the window start', () => {
    const runs = pumpSchedule(t, 'before', 5);
    expect(runs[0]).toEqual({
      pumpId: 'p1',
      hp: 5,
      starter: 'auto',
      startMinute: 480,
      endMinute: 540,
      hours: 1,
    });
    expect(runs[1]).toMatchObject({ pumpId: 'p2', startMinute: 510, endMinute: 570, hours: 1 });
  });

  it('reads the requested scenario', () => {
    const runs = pumpSchedule(t, 'after', 5);
    expect(runs[1]).toMatchObject({ startMinute: 540, endMinute: 600 });
  });

  it('honours a custom window start', () => {
    expect(pumpSchedule(t, 'before', 5, 0)[0]).toMatchObject({ startMinute: 0, endMinute: 60 });
  });

  it('clamps the end to the window end and shortens hours', () => {
    // K has 96 steps x 5 min = 8 h window (480..960); pump starts at step 90 for 12 steps.
    const c = tr(
      [
        [90, 0],
        [12, 6],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    );
    c.before.K = new Array<number>(96).fill(0.5);
    const run = pumpSchedule(c, 'before', 5)[0]!;
    expect(run.endMinute).toBe(960);
    expect(run.startMinute).toBe(930);
    expect(run.hours).toBe(0.5);
  });

  it('returns no runs for a transformer without pumps', () => {
    expect(pumpSchedule({ ...t, pumps: [] }, 'before', 5)).toEqual([]);
  });

  it('skips a pump whose duration is NaN or zero', () => {
    const z = tr(
      [
        [0, 0],
        [Number.NaN, 0],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    );
    expect(pumpSchedule(z, 'before', 5)).toEqual([]);
    const half = tr(
      [
        [0, 6],
        [Number.NaN, 12],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    );
    expect(pumpSchedule(half, 'before', 5).map((r) => r.pumpId)).toEqual(['p2']);
  });

  it('returns no runs when the slot arrays and pumps differ in length', () => {
    const bad = tr(
      [
        [0, 6],
        [12, 12],
      ],
      [
        [0, 12],
        [12, 12],
      ],
    );
    bad.before.startStep = [0];
    expect(pumpSchedule(bad, 'before', 5)).toEqual([]);
    bad.after.durationSteps = [12, 12, 12];
    expect(pumpSchedule(bad, 'after', 5)).toEqual([]);
    expect(pumpSchedule(bad, 'before', 5)).toEqual([]);
  });

  it('clamps a negative start to the window start and shortens hours', () => {
    const n = tr(
      [
        [-6, 0],
        [18, 6],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    );
    const run = pumpSchedule(n, 'before', 5)[0]!;
    expect(run).toMatchObject({ startMinute: 480, endMinute: 540, hours: 1 });
  });

  it('skips a run that ends before the window starts', () => {
    const n = tr(
      [
        [-10, -8],
        [6, 6],
      ],
      [
        [0, 0],
        [1, 1],
      ],
    );
    expect(pumpSchedule(n, 'before', 5)).toEqual([]);
  });
});

describe('peakOverlap', () => {
  const run = (s: number, e: number) => ({
    pumpId: 'x',
    hp: 5,
    starter: 'auto' as const,
    startMinute: s,
    endMinute: e,
    hours: (e - s) / 60,
  });

  it('is zero for no runs', () => {
    expect(peakOverlap([])).toEqual({ count: 0, atMinute: 0 });
  });

  it('counts simultaneous pumps and reports the first minute', () => {
    expect(peakOverlap([run(480, 540), run(510, 570)])).toEqual({ count: 2, atMinute: 510 });
  });

  it('treats touching runs as not overlapping', () => {
    expect(peakOverlap([run(480, 540), run(540, 600)])).toEqual({ count: 1, atMinute: 480 });
  });

  it('reports the first of several equal peaks', () => {
    const r = [run(480, 520), run(500, 520), run(600, 660), run(620, 660)];
    expect(peakOverlap(r)).toEqual({ count: 2, atMinute: 500 });
  });
});

describe('real seed', () => {
  const fleet = Fleet.parse(
    JSON.parse(readFileSync(join(import.meta.dirname, '../../../data/fleet_seed.json'), 'utf8')),
  );

  it('the After slots never raise the peak overlap above Before', () => {
    for (const t of fleet.transformers) {
      const before = peakOverlap(pumpSchedule(t, 'before', fleet.stepMinutes)).count;
      const after = peakOverlap(pumpSchedule(t, 'after', fleet.stepMinutes)).count;
      expect(after, t.id).toBeLessThanOrEqual(before);
    }
  });
});
