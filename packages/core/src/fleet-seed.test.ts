import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Fleet } from '@levelfield/contracts';
import { peakK, slackRatio, treatmentFor } from './index';

const seedUrl = new URL('../../../data/fleet_seed.json', import.meta.url);
const fleet = Fleet.parse(JSON.parse(readFileSync(seedUrl, 'utf8')));

describe('fleet seed variety', () => {
  it('has both an overloaded and a light transformer', () => {
    const peaks = fleet.transformers.map((t) => peakK(t.before));
    expect(peaks.some((p) => p >= 1.0)).toBe(true);
    expect(peaks.some((p) => p < 0.7)).toBe(true);
  });

  it('yields at least three distinct treatments', () => {
    const treatments = new Set(
      fleet.transformers.map((t) =>
        treatmentFor({
          peakK: peakK(t.before),
          slack: slackRatio(t.meanHoursPerDay, fleet.windowHours),
        }),
      ),
    );
    expect(treatments.size).toBeGreaterThanOrEqual(3);
  });
});
