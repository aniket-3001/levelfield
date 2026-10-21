import type { Provenance } from '@levelfield/contracts';

export function ageMinutes(p: Provenance, now: Date): number {
  const ms = now.getTime() - new Date(p.observedAt).getTime();
  return Number.isFinite(ms) ? Math.max(0, ms / 60_000) : 0;
}

export function isStale(p: Provenance, now: Date, maxAgeMinutes = 1440): boolean {
  if (p.mode === 'simulated') return false;
  return ageMinutes(p, now) > maxAgeMinutes;
}

export function ageParts(minutes: number): { value: number; unit: 'minute' | 'hour' | 'day' } {
  if (!Number.isFinite(minutes) || minutes < 1) return { value: 0, unit: 'minute' };
  if (minutes < 60) return { value: Math.floor(minutes), unit: 'minute' };
  if (minutes < 1440) return { value: Math.floor(minutes / 60), unit: 'hour' };
  return { value: Math.floor(minutes / 1440), unit: 'day' };
}
