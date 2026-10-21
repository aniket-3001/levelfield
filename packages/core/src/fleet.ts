import type { Transformer, Treatment } from '@levelfield/contracts';
import { peakK } from './series';
import { slackRatio, treatmentFor } from './slack';

export function summariseFleet(
  ts: Transformer[],
  windowHours: number,
): { total: number; overloaded: number; byTreatment: Record<Treatment, number> } {
  const byTreatment: Record<Treatment, number> = { schedule: 0, swap: 0, both: 0, leave: 0 };
  let overloaded = 0;
  for (const t of ts) {
    const pk = peakK(t.before);
    if (pk >= 1.0) overloaded += 1;
    byTreatment[treatmentFor({ peakK: pk, slack: slackRatio(t.meanHoursPerDay, windowHours) })] +=
      1;
  }
  return { total: ts.length, overloaded, byTreatment };
}
