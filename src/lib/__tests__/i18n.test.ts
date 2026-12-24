import { describe, expect, it } from "vitest";
import { relativeTime } from "../format";
import {
  catalog,
  defaultLocale,
  isLocale,
  locales,
  resolveLocale,
  translate,
  type MessageKey,
} from "../i18n";

function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else {
      out[key] = String(v);
    }
  }
  return out;
}

function placeholders(text: string): string[] {
  return Array.from(text.matchAll(/\{(\w+)\}/g), (m) => m[1]!).sort();
}

describe("i18n message catalogs", () => {
  const enFlat = flatten(catalog.en as unknown as Record<string, unknown>);

  it("keeps English as the default locale", () => {
    expect(defaultLocale).toBe("en");
    expect(resolveLocale(null, null)).toBe("en");
    expect(resolveLocale("unknown", "es-ES")).toBe("en");
    expect(resolveLocale("fr", "en-US")).toBe("fr");
    expect(resolveLocale(null, "fr-SN")).toBe("fr");
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
  });

  it("ensures every locale defines every key and placeholder from en.json", () => {
    const enKeys = Object.keys(enFlat).sort();
    expect(enKeys.length).toBeGreaterThan(100);

    for (const locale of locales) {
      const flat = flatten(catalog[locale] as unknown as Record<string, unknown>);
      expect(Object.keys(flat).sort()).toEqual(enKeys);
      for (const key of enKeys) {
        expect(flat[key]?.trim().length, `${locale}:${key} should be non-empty`).toBeGreaterThan(0);
        expect(placeholders(flat[key]!), `${locale}:${key} placeholders`).toEqual(
          placeholders(enFlat[key]!),
        );
      }
    }
  });

  it("interpolates variables across English and French", () => {
    expect(translate("en", "receipt.receiptNumber", { id: 42 })).toBe("Receipt #42");
    expect(translate("fr", "receipt.receiptNumber", { id: 42 })).toBe("Reçu #42");
    expect(translate("fr", "dashboard.paymentsToYouWaiting", { count: 3 })).toContain("3");
    expect(translate("en", "send.title" as MessageKey)).toBe("Send a payment");
    expect(translate("fr", "send.title" as MessageKey)).toBe("Envoyer un paiement");
  });

  it("formats relativeTime in French when locale is fr", () => {
    const now = Date.parse("2026-10-29T12:00:00Z");
    expect(relativeTime("2026-11-01T12:00:00Z", now, "fr")).toContain("3");
  });
});
