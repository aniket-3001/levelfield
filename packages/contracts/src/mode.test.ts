import { describe, expect, it } from 'vitest';
import { Mode, Provenance } from './index';

const valid = {
  mode: 'simulated',
  source: 'simulation seed 7',
  observedAt: '2026-10-21T08:00:00Z',
  fetchedAt: '2026-10-21T08:05:00Z',
};

describe('Mode', () => {
  it('accepts the four modes', () => {
    for (const m of ['simulated', 'rig', 'imported', 'field']) {
      expect(Mode.parse(m)).toBe(m);
    }
  });
  it('rejects unknown modes', () => {
    expect(Mode.safeParse('live').success).toBe(false);
  });
});

describe('Provenance', () => {
  it('accepts a valid record', () => {
    expect(Provenance.parse(valid)).toEqual(valid);
  });
  it('rejects a non-ISO observedAt', () => {
    expect(Provenance.safeParse({ ...valid, observedAt: 'yesterday' }).success).toBe(false);
  });
  it('rejects a non-ISO fetchedAt', () => {
    expect(Provenance.safeParse({ ...valid, fetchedAt: 'yesterday' }).success).toBe(false);
  });
  it('rejects an empty source', () => {
    expect(Provenance.safeParse({ ...valid, source: '' }).success).toBe(false);
  });
  it('accepts mode field', () => {
    expect(Provenance.safeParse({ ...valid, mode: 'field' }).success).toBe(true);
  });
});
