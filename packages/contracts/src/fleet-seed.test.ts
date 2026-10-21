import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Fleet } from './index';

const seedUrl = new URL('../../../data/fleet_seed.json', import.meta.url);

describe('data/fleet_seed.json', () => {
  it('parses against the Fleet contract with 40 transformers', () => {
    const fleet = Fleet.parse(JSON.parse(readFileSync(seedUrl, 'utf8')));
    expect(fleet.transformers).toHaveLength(40);
  });
});
