// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import type { PumpRun } from '@levelfield/core';
import { i18n, initI18n, setLanguage } from '../i18n';
import { PumpGantt } from './PumpGantt';

const ui = (el: React.ReactElement) => <I18nextProvider i18n={i18n}>{el}</I18nextProvider>;
const run = (
  pumpId: string,
  starter: PumpRun['starter'],
  startMinute: number,
  endMinute: number,
): PumpRun => ({
  pumpId,
  hp: 5,
  starter,
  startMinute,
  endMinute,
  hours: (endMinute - startMinute) / 60,
});
const runs = [
  run('p1', 'auto', 480, 600),
  run('p2', 'manual', 540, 570),
  run('p3', 'gsm', 700, 760),
];

beforeEach(() => {
  const mem = new Map<string, string>();
  initI18n({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) });
});
afterEach(async () => {
  cleanup();
  await act(() => setLanguage('en'));
});

describe('PumpGantt', () => {
  it('renders one row per pump with hours text and a starter label', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const rows = container.querySelectorAll('.gantt-row');
    expect(rows.length).toBe(3);
    expect(rows[0]!.textContent).toContain('p1');
    expect(rows[0]!.textContent).toContain('Auto starter');
    expect(rows[1]!.textContent).toContain('Manual starter');
    expect(rows[1]!.querySelector('.gantt-bar')!.textContent).toContain('0.5 h');
    expect(rows[0]!.querySelector('.gantt-bar')!.textContent).toContain('2 h');
  });

  it('labels the chart with the peak overlap and its time', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const label = container.querySelector('[data-testid="gantt"]')!.getAttribute('aria-label')!;
    expect(label).toContain('2 pumps');
    expect(label).toContain('09:00');
    expect(container.textContent).toContain('2 pumps run at the same time around 09:00');
  });

  it('says there is no overlap when pumps never run together', () => {
    const { container } = render(
      ui(<PumpGantt runs={[run('a', 'auto', 480, 540), run('b', 'auto', 540, 600)]} />),
    );
    expect(container.textContent).toContain('no overlap');
  });

  it('marks the 08, 10, 12, 14 and 16 ticks', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const ticks = [...container.querySelectorAll('.gantt-tick')].map((e) => e.textContent);
    expect(ticks).toEqual(['08', '10', '12', '14', '16']);
  });

  it('shows pumps.none and no rows for empty runs', () => {
    const { container } = render(ui(<PumpGantt runs={[]} />));
    expect(container.textContent).toContain(i18n.t('pumps.none'));
    expect(container.querySelectorAll('.gantt-row').length).toBe(0);
  });

  it('Hindi changes the labels but not the digits', async () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const en = container.querySelector('.gantt-row')!.textContent!;
    const barEn = container.querySelector('.gantt-bar')!.textContent!;
    await act(() => setLanguage('hi'));
    const hi = container.querySelector('.gantt-row')!.textContent!;
    expect(hi).not.toBe(en);
    expect(hi).toMatch(/[ऀ-ॿ]/);
    expect(container.querySelector('.gantt-bar')!.textContent).toMatch(/^2 /);
    expect(barEn).toMatch(/^2 /);
    expect(container.textContent).not.toMatch(/[०-९]/);
    expect(container.querySelector('[data-testid="gantt"]')!.getAttribute('aria-label')).toContain(
      '09:00',
    );
  });
});

describe('PumpGantt accessibility and window', () => {
  it('aria-label states the total pump count and the peak overlap', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const label = container.querySelector('[data-testid="gantt"]')!.getAttribute('aria-label')!;
    expect(label).toContain('3 pumps in total');
    expect(label).toContain('2 pumps run at the same time around 09:00');
    expect(label).toContain('from 08:00 to 16:00');
  });

  it('lists every pump with id, HP, starter word, times and hours for screen readers', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const items = [...container.querySelectorAll('ul.sr-only li')].map((e) => e.textContent!);
    expect(items.length).toBe(3);
    expect(items[1]).toContain('p2');
    expect(items[1]).toContain('5 HP');
    expect(items[1]).toContain('Manual starter');
    expect(items[1]).toContain('09:00');
    expect(items[1]).toContain('09:30');
    expect(items[1]).toContain('0.5 h');
    // The list is not inside the role=img graphic, so assistive tech can reach it.
    expect(container.querySelector('[role="img"] ul')).toBeNull();
  });

  it('follows a non-default window: ticks, label and bar position', () => {
    const r = [run('a', 'auto', 360, 450)];
    const { container } = render(
      ui(<PumpGantt runs={r} windowStartMinute={360} windowMinutes={360} />),
    );
    const ticks = [...container.querySelectorAll('.gantt-tick')].map((e) => e.textContent);
    expect(ticks).toEqual(['06', '08', '10', '12']);
    const label = container.querySelector('[data-testid="gantt"]')!.getAttribute('aria-label')!;
    expect(label).toContain('from 06:00 to 12:00');
    const bar = container.querySelector<HTMLElement>('.gantt-bar')!;
    expect(bar.style.insetInlineStart).toBe('0%');
    expect(parseFloat(bar.style.width)).toBeCloseTo(25, 5);
  });

  it('puts the hours inside a wide bar and beside a narrow one', () => {
    const { container } = render(ui(<PumpGantt runs={runs} />));
    const bars = container.querySelectorAll('.gantt-bar');
    expect(bars[0]!.getAttribute('data-place')).toBe('inside');
    expect(bars[1]!.getAttribute('data-place')).toBe('after');
    const late = render(ui(<PumpGantt runs={[run('z', 'auto', 880, 960)]} />));
    expect(late.container.querySelector('.gantt-bar')!.getAttribute('data-place')).toBe('before');
  });
});
