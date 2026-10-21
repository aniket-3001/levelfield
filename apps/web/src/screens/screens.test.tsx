// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { peakK, peakOverlap, pumpSchedule, summariseFleet } from '@levelfield/core';
import { Fleet, type Transformer } from '@levelfield/contracts';
import { ApiError, fetchFleet, fetchTransformer } from '../api/client';
import { LanguageSwitch } from '../components/LanguageSwitch';
import { TabBar } from '../components/TabBar';
import { i18n, initI18n, setLanguage } from '../i18n';
import { FleetScreen } from './FleetScreen';
import { TransformerScreen } from './TransformerScreen';

const fleet = Fleet.parse(
  JSON.parse(readFileSync(join(import.meta.dirname, '../../../../data/fleet_seed.json'), 'utf8')),
);
const ui = (el: React.ReactElement) => <I18nextProvider i18n={i18n}>{el}</I18nextProvider>;
const asFetch = (fn: () => Promise<Response>) => vi.fn(fn) as unknown as typeof fetch;

beforeEach(() => {
  const mem = new Map<string, string>();
  initI18n({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) });
});
afterEach(async () => {
  cleanup();
  await act(() => setLanguage('en'));
});

describe('FleetScreen', () => {
  it('renders one card per transformer, ranked by before-peak, with note and headline', async () => {
    const { container } = render(
      ui(<FleetScreen load={() => Promise.resolve(fleet)} onOpen={vi.fn()} />),
    );
    await waitFor(() => expect(container.querySelectorAll('button.card').length).toBe(40));
    expect(screen.getByText(fleet.note)).toBeTruthy();
    const s = summariseFleet(fleet.transformers, fleet.windowHours);
    const headline = container.querySelector('.headline')!.textContent!;
    expect(headline).toContain(String(s.overloaded));
    expect(headline).toContain(String(s.total));
    const n = (k: string) =>
      Number(container.querySelector(`[data-kpi="${k}"] .kpi-n`)!.textContent);
    expect(n('overloaded')).toBe(s.overloaded);
    for (const k of ['schedule', 'swap', 'both', 'leave'] as const) {
      expect(n(k)).toBe(s.byTreatment[k]);
    }
    expect(n('schedule') + n('swap') + n('both') + n('leave')).toBe(s.total);
    const pct = [...container.querySelectorAll('button.card .pct')].map((e) =>
      Number(e.textContent!.replace('%', '')),
    );
    expect(pct).toEqual([...pct].sort((a, b) => b - a));
    const top = Math.max(...fleet.transformers.map((t) => peakK(t.before)));
    expect(pct[0]).toBe(Math.round(top * 100));
  });

  it('clicking a card calls onOpen with its id', async () => {
    const onOpen = vi.fn();
    const { container } = render(
      ui(<FleetScreen load={() => Promise.resolve(fleet)} onOpen={onOpen} />),
    );
    await waitFor(() => expect(container.querySelectorAll('button.card').length).toBe(40));
    const top = fleet.transformers.reduce((a, b) => (peakK(b.before) > peakK(a.before) ? b : a));
    fireEvent.click(container.querySelector('button.card')!);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0]![0]).toBe(top.id);
  });

  it('shows a skeleton while loading', () => {
    render(ui(<FleetScreen load={() => new Promise(() => undefined)} onOpen={vi.fn()} />));
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('shows error title and next step, and no card, when load rejects', async () => {
    const { container } = render(
      ui(<FleetScreen load={() => Promise.reject(new Error('boom'))} onOpen={vi.fn()} />),
    );
    await waitFor(() => expect(container.textContent).toContain(i18n.t('error.title')));
    expect(container.textContent).toContain(i18n.t('error.next'));
    expect(container.querySelector('.card')).toBeNull();
    expect(container.textContent).not.toContain('boom');
  });

  it('shows the empty state for an empty list', async () => {
    const { container } = render(
      ui(
        <FleetScreen
          load={() => Promise.resolve({ ...fleet, transformers: [] })}
          onOpen={vi.fn()}
        />,
      ),
    );
    await waitFor(() => expect(container.textContent).toContain(i18n.t('fleet.empty.title')));
    expect(container.textContent).toContain(i18n.t('fleet.empty.next'));
    expect(container.querySelector('.card')).toBeNull();
  });
});

describe('fleet headline', () => {
  it('schedule + swap + both sum to the overloaded count and no outcome claim', async () => {
    const { container } = render(
      ui(<FleetScreen load={() => Promise.resolve(fleet)} onOpen={vi.fn()} />),
    );
    await waitFor(() => expect(container.querySelector('.headline')).not.toBeNull());
    const over = fleet.transformers.filter((t) => peakK(t.before) >= 1);
    let sch = 0;
    let swp = 0;
    let both = 0;
    for (const t of over) {
      const slack = 1 - t.meanHoursPerDay / fleet.windowHours;
      if (slack >= 0.4) sch += 1;
      else if (slack >= 0.25) both += 1;
      else swp += 1;
    }
    const text = container.querySelector('.headline')!.textContent!;
    expect(text).toContain(`${sch} for a new pump schedule`);
    expect(text).toContain(`${swp} for a pump swap`);
    expect(text).toContain(`${both} for both`);
    expect(sch + swp + both).toBe(over.length);
    expect(text).not.toContain('within rating');
  });
});

describe('api client', () => {
  it('throws ApiError with status 503 and no stack text', async () => {
    const stub = asFetch(() =>
      Promise.resolve(
        new Response('Traceback (most recent call last): File "x.py"', { status: 503 }),
      ),
    );
    const err = await fetchFleet(stub).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(503);
    expect((err as ApiError).message).not.toMatch(/Traceback|File|\.py|at /);
  });

  it('treats any 404 plainly', async () => {
    const stub = asFetch(() =>
      Promise.resolve(new Response('{"detail":"Not Found"}', { status: 404 })),
    );
    const err = (await fetchTransformer('nope', stub).catch((e: unknown) => e)) as ApiError;
    expect(err.status).toBe(404);
    expect(err.message).not.toContain('detail');
  });

  it('wraps network failures and invalid bodies', async () => {
    const down = asFetch(() => Promise.reject(new TypeError('fetch failed')));
    expect(await fetchFleet(down).catch((e: unknown) => e)).toBeInstanceOf(ApiError);
    const bad = asFetch(() => Promise.resolve(Response.json({ nope: 1 })));
    expect(await fetchFleet(bad).catch((e: unknown) => e)).toBeInstanceOf(ApiError);
  });

  it('parses a valid fleet and transformer, encoding the id', async () => {
    const f = asFetch(() => Promise.resolve(Response.json(fleet)));
    expect((await fetchFleet(f)).transformers.length).toBe(40);
    const t = asFetch(() => Promise.resolve(Response.json(fleet.transformers[0])));
    expect((await fetchTransformer('DT 1', t)).id).toBe(fleet.transformers[0]!.id);
    expect((t as unknown as ReturnType<typeof vi.fn>).mock.calls[0]![0]).toBe(
      '/v1/transformers/DT%201',
    );
  });
});

describe('TransformerScreen', () => {
  const find = (cmp: (b: number, a: number) => boolean): Transformer =>
    fleet.transformers.find((t) => cmp(peakK(t.before), peakK(t.after)))!;
  const show = (tr: Transformer, onBack = vi.fn()) =>
    render(
      ui(<TransformerScreen load={() => Promise.resolve(tr)} windowHours={8} onBack={onBack} />),
    );

  it('defaults to before and switches strip and tile to the after peak', async () => {
    const tr = find((b, a) => Math.round(a * 100) !== Math.round(b * 100));
    const { container } = show(tr);
    await waitFor(() => expect(container.querySelector('svg.strip')).not.toBeNull());
    const pct = (k: number) => `${Math.round(k * 100)}%`;
    const label = () => container.querySelector('svg.strip')!.getAttribute('aria-label')!;
    expect(label()).toContain(pct(peakK(tr.before)));
    expect(container.querySelector('.tile')!.textContent).toContain(pct(peakK(tr.before)));
    fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
    expect(label()).toContain(pct(peakK(tr.after)));
    expect(container.querySelector('.tile')!.textContent).toContain(pct(peakK(tr.after)));
  });

  it('does not claim improvement when after is not lower', async () => {
    const { container } = show(find((b, a) => a >= b));
    await waitFor(() => expect(container.querySelector('svg.strip')).not.toBeNull());
    expect(container.textContent).not.toContain(i18n.t('detail.noImprovement'));
    fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
    expect(container.textContent).toContain(i18n.t('detail.noImprovement'));
  });

  describe('pumps section', () => {
    const overlapOf = (tr: Transformer, w: 'before' | 'after') =>
      peakOverlap(pumpSchedule(tr, w, 5)).count;
    const gantt = (c: HTMLElement) => c.querySelector('[data-testid="gantt"]')!;
    const hhmm = (m: number) =>
      `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    // The sentence the component produces for this scenario, whatever the count is.
    const overlapText = (tr: Transformer, w: 'before' | 'after') => {
      const peak = peakOverlap(pumpSchedule(tr, w, 5));
      return peak.count > 1
        ? i18n.t('pumps.overlap', { count: peak.count, time: hhmm(peak.atMinute) })
        : i18n.t('pumps.overlap', { count: 1 });
    };

    it('is present for a real seed transformer with provenance and rows per pump', async () => {
      const tr = fleet.transformers[0]!;
      const { container } = show(tr);
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      const sec = container.querySelector('.pumps-section')!;
      expect(sec.textContent).toContain(i18n.t('pumps.title'));
      expect(sec.querySelector('[data-mode="simulated"]')).not.toBeNull();
      expect(sec.querySelectorAll('.gantt-row').length).toBe(tr.pumps.length);
    });

    it('follows the Before/After toggle', async () => {
      const tr = fleet.transformers.find((x) => overlapOf(x, 'before') !== overlapOf(x, 'after'))!;
      const { container } = show(tr);
      await waitFor(() => expect(container.querySelector('[data-testid="gantt"]')).not.toBeNull());
      const before = gantt(container).getAttribute('aria-label');
      expect(before).toContain(overlapText(tr, 'before'));
      fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
      const after = gantt(container).getAttribute('aria-label');
      expect(after).not.toBe(before);
      expect(after).toContain(overlapText(tr, 'after'));
    });

    it('derives the chart window from windowHours', async () => {
      const { container } = render(
        ui(
          <TransformerScreen
            load={() => Promise.resolve(fleet.transformers[0]!)}
            windowHours={6}
            onBack={vi.fn()}
          />,
        ),
      );
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      const ticks = [...container.querySelectorAll('.gantt-tick')].map((e) => e.textContent);
      expect(ticks).toEqual(['08', '10', '12', '14']);
      expect(gantt(container).getAttribute('aria-label')).toContain('from 08:00 to 14:00');
    });

    it('calls the After schedule a simulated proposal only under After', async () => {
      const { container } = show(fleet.transformers[0]!);
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      expect(container.textContent).not.toContain(i18n.t('pumps.proposal'));
      fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
      expect(container.textContent).toContain(i18n.t('pumps.proposal'));
    });

    it('does not imply improvement when After overlap is not lower', async () => {
      const tr = fleet.transformers.find((x) => overlapOf(x, 'after') >= overlapOf(x, 'before'))!;
      const { container } = show(tr);
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      expect(container.textContent).not.toContain(i18n.t('pumps.noReduction'));
      fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
      expect(container.textContent).toContain(i18n.t('pumps.noReduction'));
    });

    it('says nothing about reduction when After overlap is lower', async () => {
      const tr = fleet.transformers.find((x) => overlapOf(x, 'after') < overlapOf(x, 'before'))!;
      const { container } = show(tr);
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
      expect(container.textContent).not.toContain(i18n.t('pumps.noReduction'));
    });

    it('shows pumps.none for a transformer without pumps', async () => {
      const tr: Transformer = {
        ...fleet.transformers[0]!,
        pumps: [],
        before: { ...fleet.transformers[0]!.before, startStep: [], durationSteps: [] },
        after: { ...fleet.transformers[0]!.after, startStep: [], durationSteps: [] },
      };
      const { container } = show(tr);
      await waitFor(() => expect(container.querySelector('.pumps-section')).not.toBeNull());
      expect(container.querySelector('.pumps-section')!.textContent).toContain(
        i18n.t('pumps.none'),
      );
      fireEvent.click(screen.getByRole('button', { name: i18n.t('view.after') }));
      expect(container.textContent).not.toContain(i18n.t('pumps.noReduction'));
    });
  });

  it('shows the why details and back works', async () => {
    const onBack = vi.fn();
    const { container } = show(fleet.transformers[0]!, onBack);
    await waitFor(() => expect(container.querySelector('details')).not.toBeNull());
    expect(container.querySelector('details')!.textContent).toMatch(/\d\.\d\d/);
    fireEvent.click(screen.getByRole('button', { name: i18n.t('detail.back') }));
    expect(onBack).toHaveBeenCalled();
  });

  it('shows ErrorCard on failure', async () => {
    const { container } = render(
      ui(
        <TransformerScreen
          load={() => Promise.reject(new ApiError('x', 404))}
          windowHours={8}
          onBack={vi.fn()}
        />,
      ),
    );
    await waitFor(() => expect(container.textContent).toContain(i18n.t('error.title')));
    expect(container.textContent).toContain(i18n.t('error.next'));
  });
});

describe('TabBar', () => {
  it('only Fleet is active; others are aria-disabled and inert', () => {
    const onSelect = vi.fn();
    render(ui(<TabBar active="fleet" onSelect={onSelect} />));
    const tabs = screen.getAllByRole('button');
    expect(tabs.length).toBe(5);
    expect(tabs[0]!.getAttribute('aria-current')).toBe('page');
    for (const tab of tabs.slice(1)) {
      expect(tab.getAttribute('aria-disabled')).toBe('true');
      expect(tab.getAttribute('title')).toBe(i18n.t('nav.soon'));
      fireEvent.click(tab);
    }
    expect(onSelect).not.toHaveBeenCalled();
    expect(tabs[0]!.getAttribute('aria-current')).toBe('page');
    expect(tabs.every((t) => t.className.includes('tap'))).toBe(true);
  });
});

describe('LanguageSwitch', () => {
  it('changes the visible band words', async () => {
    const { container } = render(
      ui(
        <>
          <LanguageSwitch />
          <FleetScreen load={() => Promise.resolve(fleet)} onOpen={vi.fn()} />
        </>,
      ),
    );
    await waitFor(() => expect(container.querySelector('.band-word')).not.toBeNull());
    const en = container.querySelector('.band-word')!.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
    await waitFor(() => expect(container.querySelector('.band-word')!.textContent).not.toBe(en));
    expect(container.querySelector('.band-word')!.textContent).toMatch(/[ऀ-ॿ]/);
  });
});
