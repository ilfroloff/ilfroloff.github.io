import { getCollection, type CollectionEntry } from "astro:content";
import type { Locale } from "src/utils/i18n";

export type ContentEntry =
  CollectionEntry<"articles"> | CollectionEntry<"hotlinks">;

/**
 * Entries from both content collections whose `lang` frontmatter matches the
 * locale. Merged in collection order and left unsorted; callers sort with
 * `array-date-comparator` when render order matters.
 */
export function localizedEntries(locale: Locale): Promise<Array<ContentEntry>> {
  return Promise.all([
    getCollection("articles", (entry: CollectionEntry<"articles">) =>
      entry.data.lang === locale,
    ),
    getCollection("hotlinks", (entry: CollectionEntry<"hotlinks">) =>
      entry.data.lang === locale,
    ),
  ]).then(([articles, hotlinks]) => [...articles, ...hotlinks]);
}
