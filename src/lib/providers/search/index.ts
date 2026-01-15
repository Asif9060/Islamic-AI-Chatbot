import type { WebSearchProvider } from "./types";
import { SearxngProvider } from "./searxng";

export function createDefaultWebSearchProvider(): WebSearchProvider {
   return new SearxngProvider();
}

export type { WebSearchProvider, WebSearchResult } from "./types";
