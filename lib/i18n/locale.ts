export const locales = ["kk", "en", "ru"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "kk";
export const LOCALE_COOKIE = "locale";

export const localeNames: Record<Locale, string> = {
  kk: "Қазақша",
  en: "English",
  ru: "Русский",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
