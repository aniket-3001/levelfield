import { describe, expect, it } from 'vitest';
import { Fleet } from './index';

const prov = {
  mode: 'simulated',
  source: 'test',
  observedAt: '2026-10-21T08:00:00Z',
  fetchedAt: '2026-10-21T08:00:00Z',
};

const scenario = () => ({ K: [0.5, 0.6], startStep: [0, 1], durationSteps: [1, 1] });
const pump = (id: string) => ({
  id,
  hp: 5,
  distanceM: 100,
  starter: 'auto',
  declaredHours: 6,
});

function makeFleet() {
  return {
    division: 'D1',
    windowHours: 1,
    stepMinutes: 30,
    complianceAssumed: 0.8,
    note: 'n',
    provenance: prov,
    transformers: [
      {
        id: 't1',
        name: 'T1',
        village: 'V',
        ratingKva: 63,
        metered: true,
        pumps: [pump('p1'), pump('p2')],
        meanHoursPerDay: 6,
        before: scenario(),
        after: scenario(),
        provenance: prov,
      },
    ],
  };
}

describe('Fleet', () => {
  it('parses a minimal valid fleet', () => {
    expect(Fleet.safeParse(makeFleet()).success).toBe(true);
  });

  it('rejects K of the wrong length, naming the path', () => {
    const f = makeFleet();
    f.transformers[0]!.before.K = [0.5];
    const r = Fleet.safeParse(f);
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues.some((i) => i.path.join('.').includes('before.K'))).toBe(true);
    }
  });

  it('rejects startStep shorter than pumps', () => {
    const f = makeFleet();
    f.transformers[0]!.after.startStep = [0];
    expect(Fleet.safeParse(f).success).toBe(false);
  });

  it('rejects an unknown starter', () => {
    const f = makeFleet();
    f.transformers[0]!.pumps[0]!.starter = 'diesel';
    expect(Fleet.safeParse(f).success).toBe(false);
  });

  it('rejects complianceAssumed above 1', () => {
    const f = makeFleet();
    f.complianceAssumed = 1.5;
    expect(Fleet.safeParse(f).success).toBe(false);
  });
});
