import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';

export const SUPPORTED_LANGUAGES = ['en', 'hi', 'mr'] as const;
export type Lang = (typeof SUPPORTED_LANGUAGES)[number];

const STORAGE_KEY = 'lf.lang';
type LangStorage = Pick<Storage, 'getItem' | 'setItem'>;

// Single shared instance so react-i18next's useTranslation finds it.
const instance: i18n = i18next.createInstance();
let activeStorage: LangStorage | undefined;

function defaultStorage(): LangStorage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}

function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(v);
}

function readSaved(storage: LangStorage | undefined): Lang {
  try {
    const v = storage?.getItem(STORAGE_KEY);
    return isLang(v) ? v : 'en';
  } catch {
    return 'en';
  }
}

/** Initialise (or cleanly re-initialise) the shared i18n instance. Safe to call repeatedly. */
function syncHtmlLang(lang: string): void {
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export function initI18n(storage: LangStorage | undefined = defaultStorage()): i18n {
  activeStorage = storage;
  const lng = readSaved(storage);
  const options = {
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      mr: { translation: mr },
    },
    lng,
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    interpolation: { escapeValue: false },
    initAsync: false,
  };
  if (!instance.isInitialized) {
    void instance.use(initReactI18next).init(options);
  } else {
    // Re-init resets language and resources without leaking previous state.
    void instance.init(options);
  }
  syncHtmlLang(lng);
  return instance;
}

export function getI18n(): i18n {
  return instance;
}

export function setLanguage(lang: Lang): void {
  void instance.changeLanguage(lang);
  syncHtmlLang(lang);
  try {
    activeStorage?.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage may be unavailable (private mode, quota); the language still changes for this session.
  }
}

export { instance as i18n };
