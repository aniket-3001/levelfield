import type { Band } from '@levelfield/contracts';

export interface Palette {
  paper: string;
  card: string;
  ink: string;
  ink2: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  band: Record<Band, { bg: string; ink: string }>;
}

export const LIGHT: Palette = {
  paper: '#f5f1ea',
  card: '#ffffff',
  ink: '#23302b',
  ink2: '#5d6b64',
  accent: '#3f7d6e',
  accentInk: '#2f6b5d',
  accentSoft: '#dcebe5',
  band: {
    severe: { bg: '#f1c8cc', ink: '#8a2433' },
    overloaded: { bg: '#f7d3c2', ink: '#8a3b1b' },
    busy: { bg: '#f4e1b9', ink: '#7a5a14' },
    healthy: { bg: '#e6e8bd', ink: '#5a5a12' },
    light: { bg: '#d7e6d1', ink: '#35603a' },
  },
};

// Deep green-grey surfaces; band tints are dimmed, not inverted.
export const DARK: Palette = {
  paper: '#141a17',
  card: '#1d2622',
  ink: '#e6eee9',
  ink2: '#a2b2aa',
  accent: '#7cc0ae',
  accentInk: '#93d2c0',
  accentSoft: '#233a32',
  band: {
    severe: { bg: '#4a2229', ink: '#f2b8c0' },
    overloaded: { bg: '#4a2e20', ink: '#f2c3a8' },
    busy: { bg: '#4a3c1c', ink: '#efd49a' },
    healthy: { bg: '#3d4120', ink: '#dde29a' },
    light: { bg: '#2a4129', ink: '#bfdcb8' },
  },
};

function vars(p: Palette): string {
  const lines = [
    `--paper: ${p.paper};`,
    `--card: ${p.card};`,
    `--ink: ${p.ink};`,
    `--ink-2: ${p.ink2};`,
    `--accent: ${p.accent};`,
    `--accent-ink: ${p.accentInk};`,
    `--accent-soft: ${p.accentSoft};`,
  ];
  for (const [band, c] of Object.entries(p.band)) {
    lines.push(`--band-${band}-bg: ${c.bg};`, `--band-${band}-ink: ${c.ink};`);
  }
  return lines.map((l) => `  ${l}`).join('\n');
}

export function generateTokensCss(): string {
  return `/* Generated from palette.ts by \`npm run tokens -w @levelfield/web\`. Do not edit. */
:root {
${vars(LIGHT)}
  --tap-target: 2.75rem;
  --radius-card: 1.5rem;
  --blur: 14px;
  --grain-opacity: 0.35;
  color-scheme: light;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${vars(DARK).replace(/^/gm, '  ')}
    color-scheme: dark;
  }
}

:root[data-theme='dark'] {
${vars(DARK)}
  color-scheme: dark;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}

[data-saver='on'] {
  --blur: 0px;
  --grain-opacity: 0;
}
`;
}
