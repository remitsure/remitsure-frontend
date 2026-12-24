"use client";

import { localeLabels, localeNames, locales, type Locale } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("nav.languageLabel")}
      className="inline-flex items-center rounded-full border border-line bg-paper p-0.5 text-xs font-medium"
    >
      {locales.map((code: Locale) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            title={localeNames[code]}
            className={`rounded-full px-2.5 py-1 transition ${
              active ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {localeLabels[code]}
          </button>
        );
      })}
    </div>
  );
}
