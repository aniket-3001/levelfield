import type { Pump, Treatment } from '@levelfield/contracts';

export function meanDeclaredHours(pumps: Pump[]): number {
  if (pumps.length === 0) return 0;
  return pumps.reduce((sum, p) => sum + p.declaredHours, 0) / pumps.length;
}

export function slackRatio(meanHours: number, windowHours: number): number {
  if (!Number.isFinite(meanHours) || !Number.isFinite(windowHours) || windowHours <= 0) return 0;
  return 1 - meanHours / windowHours;
}

export function treatmentFor(input: { peakK: number; slack: number }): Treatment {
  const { peakK, slack } = input;
  if (!(peakK >= 0.9)) return 'leave';
  if (peakK < 1.0) return slack >= 0.4 ? 'schedule' : 'leave';
  if (slack >= 0.4) return 'schedule';
  if (slack >= 0.25) return 'both';
  return 'swap';
}
