// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { loadBand, peakK, slackRatio, treatmentFor } from '@levelfield/core';
import type { Provenance, Scenario, Transformer } from '@levelfield/contracts';
import { Fleet } from '@levelfield/contracts';
import { initI18n, setLanguage } from '../i18n';
import { LoadStrip } from './LoadStrip';
import { ModeChip } from './ModeChip';
import { ProvenanceChip } from './ProvenanceChip';
import { StatusTile } from './StatusTile';
import { TransformerCard } from './TransformerCard';
import { TreatmentChip } from './TreatmentChip';

// jsdom env: import.meta.url is not a file URL, so use dirname.
const here = import.meta.dirname;
const fleet = Fleet.parse(
  JSON.parse(readFileSync(join(here, '../../../../data/fleet_seed.json'), 'utf8')),
);
const first = fleet.transformers[0]!;
const NOW = new Date('2026-10-21T12:00:00Z');
let i18n: ReturnType<typeof initI18n>;

beforeAll(() => {
  const mem = new Map<string, string>();
  i18n = initI18n({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) });
});
afterEach(async () => {
  cleanup();
  await act(() => setLanguage('en'));
});

const ui = (el: React.ReactElement) => <I18nextProvider i18n={i18n}>{el}</I18nextProvider>;
const prov = (over: Partial<Provenance>): Provenance => ({
  mode: 'rig',
  source: 'rig-1',
  observedAt: '2026-10-21T11:00:00Z',
  fetchedAt: '2026-10-21T11:00:00Z',
  ...over,
});

describe('chips', () => {
  it('ModeChip carries data-mode and text', () => {
    render(ui(<ModeChip mode="rig" />));
    expect(screen.getByText('Rig-measured').getAttribute('data-mode')).toBe('rig');
  });
  it('TreatmentChip shows text', () => {
    render(ui(<TreatmentChip treatment="swap" />));
    expect(screen.getByText('Swap pump')).toBeTruthy();
  });
  it('ProvenanceChip shows source, age and mode; just now under a minute', () => {
    const { container, rerender } = render(
      ui(<ProvenanceChip prov={prov({ observedAt: '2026-10-21T09:00:00Z' })} now={NOW} />),
    );
    expect(container.textContent).toContain('rig-1 · 3 hours ago');
    expect(container.querySelector('[data-mode="rig"]')).not.toBeNull();
    rerender(ui(<ProvenanceChip prov={prov({ observedAt: NOW.toISOString() })} now={NOW} />));
    expect(container.textContent).toContain('Just now');
    expect(container.textContent).not.toMatch(/\b0 /);
  });
});

describe('TransformerCard', () => {
  const onOpen = vi.fn();
  it('seed card shows mode, band word, treatment, tap class, aria-label, and opens', () => {
    const { container } = render(
      ui(<TransformerCard t={first} windowHours={fleet.windowHours} onOpen={onOpen} />),
    );
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('tap');
    expect(container.querySelector('[data-mode="simulated"]')).not.toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
    const label = btn.getAttribute('aria-label')!;
    const band = container.querySelector('.band-word')!.textContent!;
    expect(band).toMatch(/Light|Healthy|Busy|Overloaded|Severe/);
    expect(label).toContain(band);
    expect(label).toContain(first.name);
    expect(label).toMatch(/\d+%/);
    expect(container.querySelector('.chip-treatment')!.textContent).toMatch(
      /Schedule|Swap pump|Both|Leave/,
    );
    btn.click();
    expect(onOpen).toHaveBeenCalled();
  });
  it('renders every seed transformer without throwing', () => {
    for (const t of fleet.transformers) {
      render(ui(<TransformerCard t={t} windowHours={fleet.windowHours} onOpen={onOpen} />));
      cleanup();
    }
  });
  it('no pumps and all-zero K: Light, Leave, no NaN', () => {
    const t: Transformer = {
      ...first,
      pumps: [],
      before: { K: first.before.K.map(() => 0), startStep: [], durationSteps: [] },
    };
    const { container } = render(
      ui(<TransformerCard t={t} windowHours={fleet.windowHours} onOpen={onOpen} />),
    );
    expect(screen.getByText('Light')).toBeTruthy();
    expect(screen.getByText('Leave')).toBeTruthy();
    expect(container.textContent).not.toContain('NaN');
  });
  it('Hindi changes the band word but not the digits', async () => {
    const { container } = render(
      ui(<TransformerCard t={first} windowHours={fleet.windowHours} onOpen={onOpen} />),
    );
    const enWord = container.querySelector('.band-word')!.textContent;
    const pct = container.querySelector('.pct')!.textContent;
    await act(() => setLanguage('hi'));
    expect(container.querySelector('.band-word')!.textContent).not.toBe(enWord);
    expect(container.querySelector('.pct')!.textContent).toBe(pct);
    expect(pct).toMatch(/^\d+%$/);
  });
});

describe('StatusTile', () => {
  it('shows number, band word and provenance mode', () => {
    const { container } = render(ui(<StatusTile peakK={1.18} provenance={prov({})} now={NOW} />));
    expect(container.textContent).toContain('118%');
    expect(container.textContent).toContain('of rating');
    expect(screen.getByText('Overloaded')).toBeTruthy();
    expect(container.querySelector('[data-mode="rig"]')).not.toBeNull();
  });
  it('rig reading 25 h old shows stale reason, no number, no band word', () => {
    const { container } = render(
      ui(
        <StatusTile
          peakK={0.4}
          provenance={prov({ observedAt: '2026-10-20T11:00:00Z' })}
          now={NOW}
        />,
      ),
    );
    expect(container.textContent).toContain(i18n.t('reason.stale_data'));
    expect(container.textContent).not.toMatch(/\d+%/);
    expect(container.querySelector('.band-word')).toBeNull();
    expect(container.querySelector('[data-mode="rig"]')).not.toBeNull();
  });
  it('non-finite peak shows no_reading reason', () => {
    const { container } = render(
      ui(<StatusTile peakK={Number.NaN} provenance={prov({})} now={NOW} />),
    );
    expect(container.textContent).toContain(i18n.t('reason.no_reading'));
    expect(container.textContent).not.toContain('NaN');
    expect(container.querySelector('.band-word')).toBeNull();
  });
});

describe('LoadStrip', () => {
  it('one rect per step, rating line, label with peak percent', () => {
    const { container } = render(
      ui(<LoadStrip scenario={first.before} stepMinutes={fleet.stepMinutes} />),
    );
    expect(container.querySelectorAll('rect').length).toBe(first.before.K.length);
    expect(screen.getByTestId('rating-line')).toBeTruthy();
    const peak = Math.round(Math.max(...first.before.K) * 100);
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain(`${peak}%`);
  });
  it('all-zero, empty K and non-finite do not throw', () => {
    const s = (K: number[]): Scenario => ({ K, startStep: [], durationSteps: [] });
    for (const K of [[0, 0, 0], [], [Number.NaN, 0.5]]) {
      const { container } = render(ui(<LoadStrip scenario={s(K)} stepMinutes={15} />));
      expect(container.innerHTML).not.toContain('NaN');
      cleanup();
    }
    render(ui(<LoadStrip scenario={s([0, 0])} stepMinutes={15} />));
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Light');
  });
});

describe('components.css', () => {
  it('tap targets use the token', () => {
    const css = readFileSync(join(here, 'components.css'), 'utf8');
    expect(css).toContain('min-height: var(--tap-target)');
  });
});

describe('fix round 1', () => {
  const onOpen = vi.fn();
  const s = (K: number[]): Scenario => ({ K, startStep: [], durationSteps: [] });
  const withPeakAt = (i: number) => s(Array.from({ length: 96 }, (_, n) => (n === i ? 1.3 : 0.2)));

  it('LoadStrip peak time starts at the window start (08:00 default)', () => {
    render(ui(<LoadStrip scenario={withPeakAt(0)} stepMinutes={5} />));
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('08:00');
    cleanup();
    render(ui(<LoadStrip scenario={withPeakAt(12)} stepMinutes={5} />));
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('09:00');
    cleanup();
    render(ui(<LoadStrip scenario={withPeakAt(12)} stepMinutes={5} windowStartMinute={0} />));
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('01:00');
  });
  it('LoadStrip keeps Latin digits in Hindi', async () => {
    render(ui(<LoadStrip scenario={withPeakAt(12)} stepMinutes={5} />));
    await act(() => setLanguage('hi'));
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/130% .* · 09:00/);
  });

  it('card with stale rig data shows reason, no percent or band word', () => {
    const t: Transformer = {
      ...first,
      provenance: prov({ observedAt: '2026-10-20T11:00:00Z' }),
    };
    const { container } = render(
      ui(<TransformerCard t={t} windowHours={fleet.windowHours} now={NOW} onOpen={onOpen} />),
    );
    const reason = i18n.t('reason.stale_data');
    expect(container.textContent).toContain(reason);
    expect(container.textContent).not.toContain('%');
    expect(container.querySelector('.band-word')).toBeNull();
    expect(container.querySelector('.chip-treatment')).toBeNull();
    expect(container.querySelector('[data-mode="rig"]')).not.toBeNull();
    const label = screen.getByRole('button').getAttribute('aria-label')!;
    expect(label).toContain(t.name);
    expect(label).toContain(reason);
    expect(label).not.toContain('%');
  });
  it('simulated data is never stale', () => {
    const t: Transformer = {
      ...first,
      provenance: { ...first.provenance, observedAt: '2025-09-15T00:00:00Z' },
    };
    const { container } = render(
      ui(<TransformerCard t={t} windowHours={fleet.windowHours} now={NOW} onOpen={onOpen} />),
    );
    expect(container.querySelector('.pct')).not.toBeNull();
    expect(container.textContent).not.toContain(i18n.t('reason.stale_data'));
  });

  it('no-pumps label instead of a zero plural', () => {
    const t: Transformer = { ...first, pumps: [] };
    const { container } = render(
      ui(<TransformerCard t={t} windowHours={fleet.windowHours} onOpen={onOpen} />),
    );
    expect(container.textContent).toContain('No pumps');
    expect(container.textContent).not.toMatch(/0 pumps/);
  });

  it('seed card values match an independent computation', () => {
    const peak = peakK(first.before);
    const band = i18n.t('band.' + loadBand(peak));
    const treat = i18n.t(
      'treatment.' +
        treatmentFor({ peakK: peak, slack: slackRatio(first.meanHoursPerDay, fleet.windowHours) }),
    );
    const pct = Math.round(peak * 100) + '%';
    const { container } = render(
      ui(<TransformerCard t={first} windowHours={fleet.windowHours} onOpen={onOpen} />),
    );
    expect(container.querySelector('.band-word')!.textContent).toBe(band);
    expect(container.querySelector('.chip-treatment')!.textContent).toBe(treat);
    expect(container.querySelector('.pct')!.textContent).toBe(pct);
    const label = screen.getByRole('button').getAttribute('aria-label')!;
    expect(label).toContain(treat);
    expect(label).toContain(pct);
  });

  it('StatusTile in Hindi changes the band word, not the digits', async () => {
    const { container } = render(ui(<StatusTile peakK={1.18} provenance={prov({})} now={NOW} />));
    const en = container.querySelector('.band-word')!.textContent;
    await act(() => setLanguage('hi'));
    expect(container.querySelector('.band-word')!.textContent).not.toBe(en);
    expect(container.querySelector('.tile-number')!.textContent).toBe('118%');
  });

  it('grain overlay sits below content', () => {
    const css = readFileSync(join(here, 'components.css'), 'utf8');
    expect(css).toMatch(/\.card > \*,\s*\.tile > \*\s*\{[^}]*z-index: 1/);
  });
});
