import type { ReasonCode, VerdictKind } from '@levelfield/contracts';

export function verdictFor(input: { peakK: number; stale: boolean }): {
  kind: VerdictKind;
  reasons: ReasonCode[];
} {
  if (!Number.isFinite(input.peakK)) return { kind: 'not_sure', reasons: ['no_reading'] };
  if (input.stale) return { kind: 'not_sure', reasons: ['stale_data'] };
  if (input.peakK >= 1.0) return { kind: 'overloaded', reasons: ['above_rating'] };
  if (input.peakK >= 0.9) return { kind: 'spiky', reasons: ['near_rating'] };
  return { kind: 'flat', reasons: ['even_load'] };
}
