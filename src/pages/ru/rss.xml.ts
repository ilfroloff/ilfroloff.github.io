import type { APIContext } from "astro";
import { buildFeed } from "src/utils/rss-feed";

export function GET(context: APIContext): Promise<Response> {
  return buildFeed("ru", context);
}
