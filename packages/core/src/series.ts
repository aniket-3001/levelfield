import type { Scenario } from '@levelfield/contracts';

export function peakK(s: Scenario): number {
  let max = 0;
  for (const k of s.K) if (Number.isFinite(k) && k > max) max = k;
  return max;
}

/** Hours with K strictly above 1.0. */
export function hoursOver(s: Scenario, stepMinutes: number): number {
  if (!Number.isFinite(stepMinutes) || stepMinutes <= 0) return 0;
  const steps = s.K.filter((k) => k > 1.0).length;
  return (steps * stepMinutes) / 60;
}
