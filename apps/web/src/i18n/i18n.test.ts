// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import { SUPPORTED_LANGUAGES, getI18n, initI18n, setLanguage } from './index';

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else Object.assign(out, flatten(v as Record<string, unknown>, key));
  }
  return out;
}

const flat = { en: flatten(en), hi: flatten(hi), mr: flatten(mr) };

function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set('lf.lang', initial);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

const REQUIRED_KEYS = [
  'app.name',
  ...['fleet', 'plan', 'prove', 'ask', 'me', 'soon'].map((k) => `nav.${k}`),
  ...['light', 'healthy', 'busy', 'overloaded', 'severe'].map((k) => `band.${k}`),
  ...['simulated', 'rig', 'imported', 'field'].map((k) => `mode.${k}`),
  ...['schedule', 'swap', 'both', 'leave'].map((k) => `treatment.${k}`),
  ...['flat', 'spiky', 'overloaded', 'not_sure'].map((k) => `verdict.${k}`),
  ...['no_reading', 'stale_data', 'above_rating', 'near_rating', 'even_load'].map(
    (k) => `reason.${k}`,
  ),
  'view.before',
  'view.after',
  'statsForNerds',
  'tile.ofRating',
  'card.pumps_one',
  'card.pumps_other',
  'card.noPumps',
  'age.justNow',
  ...['minute', 'hour', 'day'].flatMap((u) => [`age.${u}_one`, `age.${u}_other`]),
  'fleet.headline_one',
  'fleet.headline_other',
  'fleet.headline_none',
  'fleet.kpiCaption',
  'fleet.empty.title',
  'fleet.empty.next',
  'loading',
  'nav.label',
  'lang.label',
  ...['overloaded', 'schedule', 'swap', 'both', 'leave'].map((k) => `fleet.kpi.${k}`),
  ...['back', 'why', 'slack', 'meanHours', 'compare', 'noImprovement', 'peak'].map(
    (k) => `detail.${k}`,
  ),
  ...['auto', 'gsm', 'manual'].map((k) => `starter.${k}`),
  ...[
    'title',
    'none',
    'overlap_one',
    'overlap_other',
    'chart',
    'hours',
    'hp',
    'proposal',
    'noReduction',
  ].map((k) => `pumps.${k}`),
  'error.title',
  'error.next',
  'lang.en',
  'lang.hi',
  'lang.mr',
];

describe('locale files', () => {
  it('en contains every required key', () => {
    for (const k of REQUIRED_KEYS) expect(flat.en[k], k).toBeTruthy();
  });

  it('rig label and headline wording', () => {
    expect(flat.en['mode.rig']).toBe('Rig-measured');
    for (const lang of ['en', 'hi', 'mr'] as const) {
      initI18n(memoryStorage(lang));
      const t = getI18n().t;
      const a = { overloaded: 2, total: 9, schedule: 1, swap: 1, both: 0 };
      expect(t('fleet.headline', { count: 2, ...a })).toContain('9');
      expect(t('fleet.headline_none', 'fleet.kpiCaption', { total: 9 })).toContain('9');
    }
    initI18n(memoryStorage('en'));
    const t = getI18n().t;
    const a = { overloaded: 1, total: 9, schedule: 1, swap: 0, both: 0 };
    expect(t('fleet.headline', { count: 1, ...a })).toContain('is over');
    expect(t('fleet.headline', { count: 3, ...a })).toContain('are over');
  });

  it('have identical key sets', () => {
    const keys = Object.keys(flat.en).sort();
    expect(Object.keys(flat.hi).sort()).toEqual(keys);
    expect(Object.keys(flat.mr).sort()).toEqual(keys);
  });

  it('hi and mr values contain Devanagari except app.name and lang.en', () => {
    for (const lang of ['hi', 'mr'] as const) {
      for (const [k, v] of Object.entries(flat[lang])) {
        if (k === 'app.name' || k === 'lang.en') continue;
        expect(v, `${lang}.${k}`).toMatch(/[ऀ-ॿ]/);
      }
    }
  });

  it('never use Devanagari digits', () => {
    for (const lang of ['en', 'hi', 'mr'] as const) {
      for (const [k, v] of Object.entries(flat[lang])) {
        expect(v, `${lang}.${k}`).not.toMatch(/[०-९]/);
      }
    }
  });

  it('write each language name in its own script', () => {
    expect(flat.en['lang.en']).toBe('English');
    expect(flat.hi['lang.hi']).toBe('हिन्दी');
    expect(flat.mr['lang.mr']).toBe('मराठी');
  });
});

describe('initI18n', () => {
  beforeEach(() => {
    initI18n(memoryStorage());
  });

  it('exposes the supported languages', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(['en', 'hi', 'mr']);
  });

  it('falls back to en for unknown saved values', () => {
    expect(initI18n(memoryStorage('xx')).language).toBe('en');
  });

  it('falls back to en when getItem throws', () => {
    const storage = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => undefined,
    };
    expect(initI18n(storage).language).toBe('en');
  });

  it('restores a saved language', () => {
    expect(initI18n(memoryStorage('mr')).language).toBe('mr');
  });

  it('can be called repeatedly without leaking state', () => {
    initI18n(memoryStorage('hi'));
    expect(initI18n(memoryStorage()).language).toBe('en');
  });
});

describe('setLanguage', () => {
  it('changes language and persists to lf.lang', () => {
    const storage = memoryStorage();
    initI18n(storage);
    setLanguage('hi');
    expect(storage.data.get('lf.lang')).toBe('hi');
    expect(getI18n().language).toBe('hi');
  });

  it('fails silently when setItem throws', () => {
    initI18n({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(() => setLanguage('mr')).not.toThrow();
    expect(getI18n().language).toBe('mr');
  });
});

describe('plurals', () => {
  for (const lang of ['en', 'hi', 'mr'] as const) {
    it(`age.minute carries the count in ${lang}`, () => {
      initI18n(memoryStorage(lang));
      expect(getI18n().t('age.minute', { count: 5 })).toContain('5');
      expect(getI18n().t('age.minute', { count: 1 })).toContain('1');
    });
  }

  it('English singular differs from plural', () => {
    initI18n(memoryStorage('en'));
    const t = getI18n().t;
    expect(t('age.minute', { count: 1 })).not.toBe(t('age.minute', { count: 5 }));
  });
});

describe('pumps.overlap', () => {
  for (const lang of ['en', 'hi', 'mr'] as const) {
    it(`carries count and time with Latin digits in ${lang}`, () => {
      initI18n(memoryStorage(lang));
      const out = getI18n().t('pumps.overlap', { count: 3, time: '09:15' });
      expect(out).toContain('3');
      expect(out).toContain('09:15');
    });
  }
});

describe('pumps window and row keys', () => {
  for (const lang of ['en', 'hi', 'mr'] as const) {
    it(`interpolate times, counts and row details with Latin digits in ${lang}`, () => {
      initI18n(memoryStorage(lang));
      const t = getI18n().t;
      const chart = t('pumps.chart', { from: '06:00', to: '12:00' });
      expect(chart).toContain('06:00');
      expect(chart).toContain('12:00');
      expect(t('pumps.total', { count: 12 })).toContain('12');
      const row = t('pumps.row', {
        id: 'P1',
        hp: '5 HP',
        starter: 'S',
        start: '08:00',
        end: '09:30',
        hours: '1.5 h',
      });
      for (const part of ['P1', '5 HP', 'S', '08:00', '09:30', '1.5 h']) {
        expect(row).toContain(part);
      }
    });
  }
});

describe('html lang', () => {
  it('follows initI18n and setLanguage', () => {
    initI18n(memoryStorage('mr'));
    expect(document.documentElement.lang).toBe('mr');
    setLanguage('hi');
    expect(document.documentElement.lang).toBe('hi');
    initI18n(memoryStorage('xx'));
    expect(document.documentElement.lang).toBe('en');
  });
});
