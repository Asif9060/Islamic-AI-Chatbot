import type { WebSearchProvider, WebSearchRequest, WebSearchResult } from "./types";
import { env } from "@/lib/server/env";
import { getJson } from "@/lib/server/http";

type SearxngJsonResponse = {
   results: Array<{
      title?: string;
      url?: string;
      content?: string;
   }>;
};

export class SearxngProvider implements WebSearchProvider {
   async search(request: WebSearchRequest): Promise<WebSearchResult[]> {
      if (!env.SEARXNG_URL) {
         throw new Error("Web search is not configured. Set SEARXNG_URL.");
      }

      const url = new URL("/search", env.SEARXNG_URL);
      url.searchParams.set("q", request.query);
      url.searchParams.set("format", "json");
      url.searchParams.set("language", "en");
      url.searchParams.set("safesearch", "1");

      const json = await getJson<SearxngJsonResponse>(url.toString(), {
         timeoutMs: env.SEARXNG_TIMEOUT_MS,
      });

      const maxResults = Math.max(1, Math.min(request.maxResults ?? 5, 10));
      const results: WebSearchResult[] = [];

      for (const r of json.results ?? []) {
         if (!r.url || !r.title) continue;
         results.push({ title: r.title, url: r.url, snippet: r.content });
         if (results.length >= maxResults) break;
      }

      return results;
   }
}
