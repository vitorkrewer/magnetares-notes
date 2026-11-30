import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ptBR, type TranslationDictionary } from "./locales/pt-BR";

export type AppLocale = "pt-BR" | "en" | "es";

const LOCALE_STORAGE_KEY = "magnetares:locale";

const localeCache: Partial<Record<AppLocale, TranslationDictionary>> = {
  "pt-BR": ptBR,
};

async function loadLocaleDictionary(locale: AppLocale): Promise<TranslationDictionary> {
  if (localeCache[locale]) {
    return localeCache[locale]!;
  }
  if (locale === "en") {
    const mod = await import("./locales/en");
    localeCache.en = mod.en;
    return mod.en;
  }
  if (locale === "es") {
    const mod = await import("./locales/es");
    localeCache.es = mod.es;
    return mod.es;
  }
  return ptBR;
}

export function detectInitialLocale(): AppLocale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "pt-BR" || saved === "en" || saved === "es") {
      return saved;
    }
  } catch {
    // ignore storage errors
  }

  const candidates: string[] = [];
  if (typeof navigator !== "undefined") {
    if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
      candidates.push(...navigator.languages);
    } else if (navigator.language) {
      candidates.push(navigator.language);
    }
  }
  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) {
      candidates.push(intlLocale);
    }
  } catch {
    // ignore Intl errors
  }

  for (const raw of candidates) {
    const lang = String(raw || "").toLowerCase();
    if (lang.startsWith("pt")) {
      return "pt-BR";
    }
    if (lang.startsWith("es")) {
      return "es";
    }
    if (lang.startsWith("en")) {
      return "en";
    }
  }

  // Fallback internacional para idiomas fora de PT/ES (ex.: FR, DE, JA) -> Inglês
  return candidates.length > 0 ? "en" : "pt-BR";
}

export function getActiveLocale(): AppLocale {
  return detectInitialLocale();
}

type PathImpl<T, K extends keyof T> = K extends string
  ? T[K] extends Record<string, unknown>
    ? `${K}.${PathImpl<T[K], keyof T[K]>}`
    : K
  : never;

export type TranslationKey = PathImpl<TranslationDictionary, keyof TranslationDictionary>;

function resolveKey(dict: TranslationDictionary, key: string): string {
  const parts = key.split(".");
  let cursor: unknown = dict;
  for (const part of parts) {
    if (part === "__proto__" || part === "prototype" || part === "constructor") {
      return key;
    }
    if (cursor && typeof cursor === "object" && Object.prototype.hasOwnProperty.call(cursor, part)) {
      cursor = (cursor as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof cursor === "string" ? cursor : key;
}

export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, k: string) =>
    Object.prototype.hasOwnProperty.call(params, k) && params[k] !== undefined
      ? String(params[k])
      : `{{${k}}}`
  );
}

type I18nContextValue = {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  formatDate: (date?: Date | string, options?: Intl.DateTimeFormatOptions) => string;
};

const I18nContext = createContext<I18nContextValue>({
  locale: "pt-BR",
  setLocale: () => {},
  t: (key, params) => interpolate(resolveKey(ptBR, key), params),
  formatDate: (date = new Date(), options) =>
    (typeof date === "string" ? new Date(date) : date).toLocaleDateString("pt-BR", options),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(() => detectInitialLocale());
  const [dictionary, setDictionary] = useState<TranslationDictionary>(() => localeCache[locale] ?? ptBR);

  useEffect(() => {
    let active = true;
    document.documentElement.lang = locale;
    void loadLocaleDictionary(locale).then((dict) => {
      if (active) setDictionary(dict);
    });
    return () => {
      active = false;
    };
  }, [locale]);

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("magnetares:locale-changed", { detail: next }));
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      const raw = resolveKey(dictionary, key);
      const fallback = raw === key ? resolveKey(ptBR, key) : raw;
      return interpolate(fallback, params);
    },
    [dictionary]
  );

  const formatDate = useCallback(
    (date: Date | string = new Date(), options?: Intl.DateTimeFormatOptions) => {
      const d = typeof date === "string" ? new Date(date) : date;
      if (Number.isNaN(d.getTime())) return "";
      return d.toLocaleDateString(locale, options);
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, formatDate }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
