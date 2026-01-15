import { createDefaultAiProvider } from "@/lib/providers/ai";
import { SEARCH_QUERY_PROMPT } from "@/lib/prompts/islamic";
import { env } from "@/lib/server/env";
import { assertAiConfigured } from "@/lib/server/env-validate";
import { getJson } from "@/lib/server/http";
import { safeTrim } from "@/lib/shared/text";
import type {
   SearchApiRequest,
   SearchApiResponse,
   SearchApiSource,
} from "@/lib/api/search-contract";

export const runtime = "nodejs";

const BLOCKED_HOST_SUBSTRINGS = [
   "reddit.com",
   "quora.com",
   "stackexchange.com",
   "stackoverflow.com",
   "medium.com",
   "blogspot.",
   "wordpress.",
   "tumblr.com",
   "facebook.com",
   "twitter.com",
   "x.com",
   "tiktok.com",
   "instagram.com",
   "youtube.com",
   "youtu.be",
   "pinterest.",
   "discord.",
   "forum.",
];

const PREFERRED_HOSTS = [
   "quran.com",
   "sunnah.com",
   "islamqa.info",
   "islamweb.net",
   "dar-alifta.org",
   "seekersguidance.org",
];

function hostOf(url: string): string {
   try {
      return new URL(url).hostname.toLowerCase();
   } catch {
      return "";
   }
}

function isBlocked(url: string): boolean {
   const host = hostOf(url);
   if (!host) return true;
   return BLOCKED_HOST_SUBSTRINGS.some((s) => host.includes(s));
}

function preferredRank(url: string): number {
   const host = hostOf(url);
   const idx = PREFERRED_HOSTS.findIndex((h) => host === h || host.endsWith(`.${h}`));
   return idx === -1 ? 999 : idx;
}

function sanitizeSnippet(input: string | undefined, maxLen: number): string | undefined {
   if (!input) return undefined;
   const text = safeTrim(input.replace(/<[^>]*>/g, " "));
   if (!text) return undefined;
   if (text.length <= maxLen) return text;
   return text.slice(0, maxLen - 1) + "…";
}

function buildWebContext(query: string, sources: SearchApiSource[]): string {
   const lines: string[] = [];
   lines.push(`WEB_CONTEXT`);
   lines.push(`Query: ${query}`);
   lines.push("");
   lines.push("Sources (titles/links/snippets):");

   sources.forEach((s, i) => {
      lines.push(`${i + 1}. ${s.title} — ${s.url}`);
      if (s.snippet) lines.push(`   Snippet: ${s.snippet}`);
   });

   return lines.join("\n");
}

async function generateSearchQuery(question: string): Promise<string> {
   assertAiConfigured();
   const ai = createDefaultAiProvider();
   const out = await ai.chat({
      messages: [
         { role: "system", content: SEARCH_QUERY_PROMPT },
         { role: "user", content: question },
      ],
      temperature: 0,
   });

   // One-line query only.
   const q = safeTrim(out.content.split(/\r?\n/)[0] ?? "");
   if (!q) throw new Error("Failed to generate a search query.");
   if (q.length > 160) return q.slice(0, 160);
   return q;
}

type SerpApiResponse = {
   organic_results?: Array<{
      title?: string;
      link?: string;
      snippet?: string;
   }>;
};

async function searchWithSerpApi(query: string): Promise<SearchApiSource[]> {
   if (!env.SERPAPI_API_KEY) {
      throw new Error("SERPAPI_API_KEY is not configured.");
   }

   const url = new URL("https://serpapi.com/search.json");
   url.searchParams.set("engine", "google");
   url.searchParams.set("q", query);
   url.searchParams.set("api_key", env.SERPAPI_API_KEY);
   url.searchParams.set("hl", "en");
   url.searchParams.set("safe", "active");

   const json = await getJson<SerpApiResponse>(url.toString(), { timeoutMs: 9000 });
   const out: SearchApiSource[] = [];

   for (const r of json.organic_results ?? []) {
      if (!r.title || !r.link) continue;
      if (isBlocked(r.link)) continue;
      out.push({
         title: safeTrim(r.title),
         url: r.link,
         snippet: sanitizeSnippet(r.snippet, 260),
      });
      if (out.length >= 8) break;
   }

   return out;
}

type SerperResponse = {
   organic?: Array<{
      title?: string;
      link?: string;
      snippet?: string;
   }>;
};

async function searchWithSerper(query: string): Promise<SearchApiSource[]> {
   if (!env.SERPER_API_KEY) {
      throw new Error("SERPER_API_KEY is not configured.");
   }

   const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
         "X-API-KEY": env.SERPER_API_KEY,
         "Content-Type": "application/json",
      },
      body: JSON.stringify({
         q: query,
         gl: "us",
         hl: "en",
      }),
   });

   if (!res.ok) {
      throw new Error(`Serper API error: ${res.status} ${res.statusText}`);
   }

   const json = (await res.json()) as SerperResponse;
   const out: SearchApiSource[] = [];

   for (const r of json.organic ?? []) {
      if (!r.title || !r.link) continue;
      if (isBlocked(r.link)) continue;
      out.push({
         title: safeTrim(r.title),
         url: r.link,
         snippet: sanitizeSnippet(r.snippet, 260),
      });
      if (out.length >= 8) break;
   }

   return out;
}

type DdgInstantAnswerResponse = {
   AbstractText?: string;
   AbstractURL?: string;
   Heading?: string;
   Results?: Array<{ Text?: string; FirstURL?: string }>;
   RelatedTopics?: Array<
      | { Text?: string; FirstURL?: string }
      | { Topics?: Array<{ Text?: string; FirstURL?: string }> }
   >;
};

function flattenRelatedTopics(
   related: DdgInstantAnswerResponse["RelatedTopics"]
): Array<{ Text?: string; FirstURL?: string }> {
   const out: Array<{ Text?: string; FirstURL?: string }> = [];
   for (const item of related ?? []) {
      if ("Topics" in item && Array.isArray(item.Topics)) {
         out.push(...item.Topics);
      } else {
         out.push(item as { Text?: string; FirstURL?: string });
      }
   }
   return out;
}

async function searchWithDuckDuckGoInstant(query: string): Promise<SearchApiSource[]> {
   const url = new URL("https://api.duckduckgo.com/");
   url.searchParams.set("q", query);
   url.searchParams.set("format", "json");
   url.searchParams.set("no_html", "1");
   url.searchParams.set("skip_disambig", "1");

   const json = await getJson<DdgInstantAnswerResponse>(url.toString(), {
      timeoutMs: 9000,
   });

   const out: SearchApiSource[] = [];

   if (json.AbstractURL && json.Heading) {
      if (!isBlocked(json.AbstractURL)) {
         out.push({
            title: safeTrim(json.Heading),
            url: json.AbstractURL,
            snippet: sanitizeSnippet(json.AbstractText, 260),
         });
      }
   }

   for (const r of json.Results ?? []) {
      if (!r.FirstURL || !r.Text) continue;
      if (isBlocked(r.FirstURL)) continue;
      out.push({
         title: safeTrim(r.Text),
         url: r.FirstURL,
         snippet: undefined,
      });
      if (out.length >= 8) break;
   }

   if (out.length < 8) {
      for (const r of flattenRelatedTopics(json.RelatedTopics)) {
         if (!r.FirstURL || !r.Text) continue;
         if (isBlocked(r.FirstURL)) continue;
         out.push({
            title: safeTrim(r.Text),
            url: r.FirstURL,
            snippet: undefined,
         });
         if (out.length >= 8) break;
      }
   }

   return out;
}

function filterAndRankSources(sources: SearchApiSource[]): SearchApiSource[] {
   const unique = new Map<string, SearchApiSource>();
   for (const s of sources) {
      if (!s.url || !s.title) continue;
      if (isBlocked(s.url)) continue;
      if (!unique.has(s.url)) unique.set(s.url, s);
   }

   return [...unique.values()]
      .sort((a, b) => {
         const ra = preferredRank(a.url);
         const rb = preferredRank(b.url);
         if (ra !== rb) return ra - rb;
         return a.title.localeCompare(b.title);
      })
      .slice(0, 6);
}

export async function POST(req: Request) {
   let body: SearchApiRequest;
   try {
      body = (await req.json()) as SearchApiRequest;
   } catch {
      const res: SearchApiResponse = { status: "error", error: "Invalid JSON body." };
      return Response.json(res, { status: 400 });
   }

   const question = safeTrim(body.question ?? "");
   if (!question) {
      const res: SearchApiResponse = { status: "error", error: "question is required." };
      return Response.json(res, { status: 400 });
   }

   if (body.language && body.language !== "en") {
      const res: SearchApiResponse = {
         status: "error",
         error: 'Only language="en" is supported right now.',
      };
      return Response.json(res, { status: 400 });
   }

   try {
      const query = await generateSearchQuery(question);

      // Priority: Serper.dev > SerpAPI > DuckDuckGo Instant Answer
      let rawSources: SearchApiSource[];
      if (env.SERPER_API_KEY) {
         rawSources = await searchWithSerper(query);
      } else if (env.SERPAPI_API_KEY) {
         rawSources = await searchWithSerpApi(query);
      } else {
         rawSources = await searchWithDuckDuckGoInstant(query);
      }

      const sources = filterAndRankSources(rawSources).map((s) => ({
         ...s,
         snippet: sanitizeSnippet(s.snippet, 260),
      }));

      const webContext = buildWebContext(query, sources);

      const res: SearchApiResponse = {
         status: "ok",
         query,
         webContext,
         sources,
      };
      return Response.json(res);
   } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error.";
      const res: SearchApiResponse = { status: "error", error: msg };
      return Response.json(res, { status: 500 });
   }
}
