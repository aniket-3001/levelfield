import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { DARK, LIGHT, generateTokensCss } from './palette';

describe('contrastRatio', () => {
  it('black on white is 21', () => {
    expect(Math.abs(contrastRatio('#000000', '#ffffff') - 21)).toBeLessThan(0.05);
  });
  it('#777777 on white is about 4.48', () => {
    expect(Math.abs(contrastRatio('#777777', '#ffffff') - 4.48)).toBeLessThan(0.02);
  });
});

describe.each([
  ['LIGHT', LIGHT],
  ['DARK', DARK],
] as const)('%s palette', (_name, p) => {
  const pairs: [string, string, string][] = [
    ['ink/paper', p.ink, p.paper],
    ['ink2/paper', p.ink2, p.paper],
    ['ink2/card', p.ink2, p.card],
    ['accentInk/accentSoft', p.accentInk, p.accentSoft],
    ['accentInk/paper', p.accentInk, p.paper],
    ...Object.entries(p.band).map(([k, v]): [string, string, string] => [`band ${k}`, v.ink, v.bg]),
  ];
  it.each(pairs)('%s >= 4.5', (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

it('white on light accent >= 4.5', () => {
  expect(contrastRatio('#ffffff', LIGHT.accent)).toBeGreaterThanOrEqual(4.5);
});

describe('tokens.css', () => {
  const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
  it('equals the generator output', () => {
    expect(css).toBe(generateTokensCss());
  });
  it('has the fixed tokens', () => {
    expect(css).toContain('--tap-target: 2.75rem');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).toContain('data-saver');
  });
});
