import { z } from 'zod';

export const Mode = z.enum(['simulated', 'rig', 'imported', 'field']);
export type Mode = z.infer<typeof Mode>;

export const Provenance = z.object({
  mode: Mode,
  source: z.string().min(1),
  observedAt: z.iso.datetime(),
  fetchedAt: z.iso.datetime(),
});
export type Provenance = z.infer<typeof Provenance>;
