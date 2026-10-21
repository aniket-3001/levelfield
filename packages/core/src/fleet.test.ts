import { describe, expect, it } from 'vitest';
import type { Transformer } from '@levelfield/contracts';
import { summariseFleet } from './fleet';
import { peakK } from './series';
import { loadBand } from './bands';
import { meanDeclaredHours } from './slack';
import { verdictFor } from './verdict';

const prov = {
  mode: 'simulated' as const,
  source: 's',
  observedAt: '2026-10-21T00:00:00.000Z',
  fetchedAt: '2026-10-21T00:00:00.000Z',
};
const mk = (id: string, K: number[], meanHoursPerDay: number, pumps = 0): Transformer => ({
  id,
  name: id,
  village: 'v',
  ratingKva: 63,
  metered: true,
  pumps: Array.from({ length: pumps }, (_, i) => ({
    id: `p${i}`,
    hp: 5,
    distanceM: 10,
    starter: 'auto' as const,
    declaredHours: 4,
  })),
  meanHoursPerDay,
  before: { K, startStep: [], durationSteps: [] },
  after: { K, startStep: [], durationSteps: [] },
  provenance: prov,
});

describe('summariseFleet', () => {
  it('counts overloaded and treatments (window 8h)', () => {
    const r = summariseFleet([mk('a', [1.38], 4), mk('b', [1.12], 6.5), mk('c', [0.5], 4)], 8);
    expect(r).toEqual({
      total: 3,
      overloaded: 2,
      byTreatment: { schedule: 1, swap: 1, both: 0, leave: 1 },
      overloadedByTreatment: { schedule: 1, swap: 1, both: 0, leave: 0 },
    });
  });
  it('handles empty fleet', () => {
    expect(summariseFleet([], 8)).toEqual({
      total: 0,
      overloaded: 0,
      byTreatment: { schedule: 0, swap: 0, both: 0, leave: 0 },
      overloadedByTreatment: { schedule: 0, swap: 0, both: 0, leave: 0 },
    });
  });
  it('empty-pump all-zero transformer yields no NaN', () => {
    const t = mk('z', [0, 0, 0], 0, 0);
    expect(meanDeclaredHours(t.pumps)).toBe(0);
    const pk = peakK(t.before);
    expect(pk).toBe(0);
    expect(loadBand(pk)).toBe('light');
    expect(verdictFor({ peakK: pk, stale: false }).kind).toBe('flat');
    const r = summariseFleet([t], 8);
    expect(r.byTreatment.leave).toBe(1);
    expect(JSON.stringify(r)).not.toContain('null');
  });

  it('overloadedByTreatment counts treatments among overloaded only', () => {
    const r = summariseFleet([mk('a', [1.38], 4), mk('b', [1.12], 6.5), mk('c', [0.95], 4)], 8);
    expect(r.overloadedByTreatment).toEqual({ schedule: 1, swap: 1, both: 0, leave: 0 });
    expect(r.byTreatment.schedule).toBe(2);
  });
});
