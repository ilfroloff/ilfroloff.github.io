import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import arrayDateComparator from "src/utils/array-date-comparator";
import { localizedEntries } from "src/utils/content-entries";
import { localePrefix, type Locale } from "src/utils/i18n";
import { getLabels } from "src/utils/i18n-labels";

const feedLanguages: Record<Locale, string> = {
  en: "en-us",
  ru: "ru-ru",
};

/**
 * Builds the localized RSS feed for one locale: articles and hotlinks merged,
 * newest first. `@astrojs/rss` absolutizes `link` against the configured site
 * and derives `guid` from it.
 */
export async function buildFeed(
  locale: Locale,
  context: APIContext,
): Promise<Response> {
  if (!context.site) {
    throw new Error("RSS feeds require `site` to be set in astro.config.mjs");
  }
  const entries = await localizedEntries(locale);
  const labels = getLabels(locale);
  const prefix = localePrefix(locale);
  return rss({
    title: labels.me,
    description: labels.description,
    site: context.site,
    customData: `<language>${feedLanguages[locale]}</language>`,
    items: entries
      .sort(arrayDateComparator((entry) => entry.data.publishedAt))
      .map((entry) => ({
        title: entry.data.title,
        description: entry.data.brief ?? entry.data.title,
        link: `${prefix}/${entry.data.slug}/`,
        pubDate: entry.data.publishedAt,
        categories: entry.data.tags,
      })),
  });
}
