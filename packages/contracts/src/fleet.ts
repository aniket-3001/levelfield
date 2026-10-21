import { z } from 'zod';
import { Provenance } from './mode';

export const Band = z.enum(['light', 'healthy', 'busy', 'overloaded', 'severe']);
export type Band = z.infer<typeof Band>;

export const Treatment = z.enum(['schedule', 'swap', 'both', 'leave']);
export type Treatment = z.infer<typeof Treatment>;

export const VerdictKind = z.enum(['flat', 'spiky', 'overloaded', 'not_sure']);
export type VerdictKind = z.infer<typeof VerdictKind>;

export const ReasonCode = z.enum([
  'no_reading',
  'stale_data',
  'above_rating',
  'near_rating',
  'even_load',
]);
export type ReasonCode = z.infer<typeof ReasonCode>;

export const Pump = z.object({
  id: z.string(),
  hp: z.number(),
  distanceM: z.number(),
  starter: z.enum(['auto', 'gsm', 'manual']),
  declaredHours: z.number(),
});
export type Pump = z.infer<typeof Pump>;

/** K is load per unit of rating, one value per step. */
export const Scenario = z.object({
  K: z.array(z.number()),
  startStep: z.array(z.number()),
  durationSteps: z.array(z.number()),
});
export type Scenario = z.infer<typeof Scenario>;

export const Transformer = z.object({
  id: z.string(),
  name: z.string(),
  village: z.string(),
  ratingKva: z.number(),
  metered: z.boolean(),
  pumps: z.array(Pump),
  meanHoursPerDay: z.number(),
  before: Scenario,
  after: Scenario,
  provenance: Provenance,
});
export type Transformer = z.infer<typeof Transformer>;

export const Fleet = z
  .object({
    division: z.string(),
    windowHours: z.number(),
    stepMinutes: z.number(),
    complianceAssumed: z.number().min(0).max(1),
    note: z.string(),
    provenance: Provenance,
    transformers: z.array(Transformer),
  })
  .superRefine((fleet, ctx) => {
    const steps = (fleet.windowHours * 60) / fleet.stepMinutes;
    fleet.transformers.forEach((t, ti) => {
      for (const key of ['before', 'after'] as const) {
        const s = t[key];
        const base = ['transformers', ti, key];
        if (s.K.length !== steps) {
          ctx.addIssue({
            code: 'custom',
            path: [...base, 'K'],
            message: `K length ${s.K.length} must equal ${steps}`,
          });
        }
        for (const f of ['startStep', 'durationSteps'] as const) {
          if (s[f].length !== t.pumps.length) {
            ctx.addIssue({
              code: 'custom',
              path: [...base, f],
              message: `${f} length ${s[f].length} must equal pumps length ${t.pumps.length}`,
            });
          }
        }
      }
    });
  });
export type Fleet = z.infer<typeof Fleet>;
