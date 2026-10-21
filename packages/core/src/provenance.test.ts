import { describe, expect, it } from 'vitest';
import { ageMinutes, ageParts, isStale } from './provenance';

const now = new Date('2026-10-21T12:00:00.000Z');
const prov = (mode: 'rig' | 'simulated', hoursAgo: number) => {
  const t = new Date(now.getTime() - hoursAgo * 3600_000).toISOString();
  return { mode, source: 's', observedAt: t, fetchedAt: t };
};

describe('provenance', () => {
  it('ageMinutes is never negative', () => {
    expect(ageMinutes(prov('rig', -2), now)).toBe(0);
    expect(ageMinutes(prov('rig', 1), now)).toBe(60);
  });
  it('isStale thresholds', () => {
    expect(isStale(prov('rig', 25), now)).toBe(true);
    expect(isStale(prov('rig', 23), now)).toBe(false);
    expect(isStale(prov('simulated', 400 * 24), now)).toBe(false);
  });
  it.each([
    [0.4, 0, 'minute'],
    [59, 59, 'minute'],
    [60, 1, 'hour'],
    [1439, 23, 'hour'],
    [1440, 1, 'day'],
  ])('ageParts(%s)', (m, value, unit) => {
    expect(ageParts(m)).toEqual({ value, unit });
  });
});
