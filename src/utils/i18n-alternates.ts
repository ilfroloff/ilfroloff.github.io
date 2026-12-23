import { localizedEntries } from "src/utils/content-entries";
import {
  getLocaleFromPath,
  localePrefix,
  locales,
  type Locale,
} from "src/utils/i18n";

export interface LocaleAlternate {
  locale: Locale;
  /** Site-relative path with trailing slash, e.g. "/ru/death-of-coding/". */
  path: string;
}

/** og:locale / og:locale:alternate tags per site locale. */
export const ogLocaleTags: Record<Locale, string> = {
  en: "en_US",
  ru: "ru_RU",
};

// Home, articles and hotlinks listings are hand-written per locale under
// src/pages/; slug and tag pages depend on content and must be checked,
// because not every entry has a translation in the other locale.
const staticPageBases: Array<string> = ["", "articles", "hotlinks"];

function localizedPathFor(locale: Locale, base: string): string {
  return `/${localePrefix(locale)}/${base}/`.replace(/\/{2,}/g, "/");
}

async function localeHasPage(locale: Locale, base: string): Promise<boolean> {
  if (staticPageBases.includes(base)) return true;
  const entries = await localizedEntries(locale);
  if (base.startsWith("tags/")) {
    const tag = base.slice("tags/".length);
    return (
      !tag.includes("/") &&
      entries.some((entry) => entry.data.tags?.includes(tag))
    );
  }
  if (base.includes("/")) return false;
  return entries.some((entry) => entry.data.slug === base);
}

/**
 * Given a page pathname (e.g. "/ru/death-of-coding/"), returns one entry per
 * locale that actually has a rendered version of that page, so callers can
 * never emit an hreflang link to a nonexistent translation.
 */
export async function getLocaleAlternates(
  pathname: string,
): Promise<Array<LocaleAlternate>> {
  const currentLocale = getLocaleFromPath(pathname);
  const prefix = localePrefix(currentLocale);
  const base =
    prefix && pathname.startsWith(prefix)
      ? pathname.slice(prefix.length).replace(/^\/|\/$/g, "")
      : pathname.replace(/^\/|\/$/g, "");

  const existing = await Promise.all(
    locales.map((locale) => localeHasPage(locale, base)),
  );
  return locales
    .filter((_locale, i) => existing[i])
    .map((locale) => ({ locale, path: localizedPathFor(locale, base) }));
}
