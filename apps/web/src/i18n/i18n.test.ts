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

describe('locale files', () => {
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
