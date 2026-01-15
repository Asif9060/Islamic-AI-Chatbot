import type { ChatbotReplyRequest, ChatbotReplyResult } from "./types";
import {
   evaluateAssistantOutputPolicy,
   evaluateUserMessagePolicy,
   islamicSystemPrompt,
} from "./policy";
import type { AiProvider } from "@/lib/providers/ai";
import type { WebSearchProvider, WebSearchResult } from "@/lib/providers/search";
import { safeTrim } from "@/lib/shared/text";

type EngineDeps = {
   ai: AiProvider;
   webSearch: WebSearchProvider;
};

function formatSearchContext(results: WebSearchResult[]): string {
   const lines: string[] = [];
   lines.push("Web search results (use only as supporting context; do not fabricate):");
   for (const r of results) {
      lines.push(`- ${r.title} (${r.url})`);
      if (r.snippet) lines.push(`  Snippet: ${safeTrim(r.snippet)}`);
   }
   return lines.join("\n");
}

export class IslamicChatbotEngine {
   private ai: AiProvider;
   private webSearch: WebSearchProvider;

   constructor(deps: EngineDeps) {
      this.ai = deps.ai;
      this.webSearch = deps.webSearch;
   }

   async reply(request: ChatbotReplyRequest): Promise<ChatbotReplyResult> {
      const userText = safeTrim(request.userMessage);
      const pre = evaluateUserMessagePolicy(userText);
      if (!pre.allow) {
         return {
            status: "refused",
            answer: pre.refusal,
            usedWeb: false,
         };
      }

      let citations: { title: string; url: string }[] | undefined;
      let searchContext: string | undefined;

      if (request.useWebSearch) {
         const results = await this.webSearch.search({ query: userText, maxResults: 5 });
         citations = results.map((r) => ({ title: r.title, url: r.url }));
         searchContext = formatSearchContext(results);
      }

      const system = islamicSystemPrompt({ useWebSearch: request.useWebSearch });

      const messages = [
         { role: "system" as const, content: system },
         ...(searchContext ? [{ role: "system" as const, content: searchContext }] : []),
         { role: "user" as const, content: userText },
      ];

      const aiRes = await this.ai.chat({ messages, temperature: 0.2 });
      const content = safeTrim(aiRes.content);

      const post = evaluateAssistantOutputPolicy(content);
      if (!post.allow) {
         return {
            status: "refused",
            answer: post.refusal,
            usedWeb: false,
         };
      }

      return {
         status: "ok",
         answer: content,
         citations,
         usedWeb: Boolean(request.useWebSearch),
      };
   }
}
