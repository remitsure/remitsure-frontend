import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

export type Messages = typeof en;

export const locales = ["en", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_STORAGE_KEY = "remitsure.locale";

export const localeLabels: Record<Locale, string> = {
  en: "EN",
  fr: "FR",
};

export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

export const catalog: Record<Locale, Messages> = {
  en,
  fr,
};

type DotPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${DotPaths<T[K]>}`;
}[keyof T & string];

export type MessageKey = DotPaths<Messages>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function resolveLocale(saved?: string | null, browserLanguage?: string | null): Locale {
  if (isLocale(saved)) return saved;
  const code = browserLanguage?.split("-")[0]?.toLowerCase();
  if (isLocale(code)) return code;
  return defaultLocale;
}

function lookup(messages: unknown, path: string): string | undefined {
  let cur: unknown = messages;
  for (const part of path.split(".")) {
    if (!cur || typeof cur !== "object" || !(part in cur)) return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translate(
  locale: Locale,
  key: MessageKey,
  values?: Record<string, string | number>,
): string {
  const template = lookup(catalog[locale], key) ?? lookup(catalog[defaultLocale], key) ?? key;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : `{${name}}`,
  );
}
