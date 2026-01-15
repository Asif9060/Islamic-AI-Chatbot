import type { ChatApiRequest, ChatApiResponse } from "@/lib/api/chat-contract";
import { safeTrim } from "@/lib/shared/text";
import type { ClassifyApiResponse } from "@/lib/api/classify-contract";
import type { SearchApiResponse } from "@/lib/api/search-contract";
import { createDefaultAiProvider } from "@/lib/providers/ai";
import {
   CHAT_PROMPT_NO_WEB,
   CHAT_PROMPT_WITH_WEB,
   SYSTEM_PROMPT,
} from "@/lib/prompts/islamic";
import { assertAiConfigured } from "@/lib/server/env-validate";

export const runtime = "nodejs";

function refusalForNonIslamic(): string {
   return (
      "I can only answer Islam-related questions (Qur’an, Sunnah, worship, manners, basic fiqh).\n\n" +
      "Please rephrase your question in an Islamic context—for example: ‘From an Islamic perspective, what is the ruling/etiquette on …?’"
   );
}

function refusalForInsufficientSources(): string {
   return (
      "I can’t answer safely from the available web sources. " +
      "Please try a more specific question, or consult a qualified scholar."
   );
}

async function callClassify(
   req: Request,
   message: string
): Promise<"ISLAMIC" | "NOT_ISLAMIC"> {
   const url = new URL("/api/classify", req.url);
   const res = await fetch(url.toString(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, language: "en" }),
   });

   const json = (await res.json().catch(() => null)) as ClassifyApiResponse | null;
   if (!json || json.status !== "ok") {
      const err = json && json.status === "error" ? json.error : "Classifier failed.";
      throw new Error(err);
   }
   return json.label;
}

async function callSearch(
   req: Request,
   question: string
): Promise<{ webContext: string; sources: { title: string; url: string }[] }> {
   const url = new URL("/api/search", req.url);
   const res = await fetch(url.toString(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, language: "en" }),
   });

   const json = (await res.json().catch(() => null)) as SearchApiResponse | null;
   if (!json || json.status !== "ok") {
      const err = json && json.status === "error" ? json.error : "Search failed.";
      throw new Error(err);
   }

   return {
      webContext: json.webContext,
      sources: (json.sources ?? []).map((s) => ({ title: s.title, url: s.url })),
   };
}

function buildSystemContent(...parts: string[]): string {
   return parts
      .map((p) => safeTrim(p))
      .filter(Boolean)
      .join("\n\n");
}

export async function POST(req: Request) {
   let body: ChatApiRequest;
   try {
      body = (await req.json()) as ChatApiRequest;
   } catch {
      const res: ChatApiResponse = {
         status: "error",
         answer: "Invalid JSON body.",
         usedWeb: false,
      };
      return Response.json(res, { status: 400 });
   }

   const message = safeTrim(body.message ?? "");
   const webEnabled = Boolean(body.webEnabled);
   const language = body.language;

   if (!message) {
      const res: ChatApiResponse = {
         status: "error",
         answer: "message is required.",
         usedWeb: false,
      };
      return Response.json(res, { status: 400 });
   }

   if (language !== "en") {
      const res: ChatApiResponse = {
         status: "error",
         answer: 'Only language="en" is supported right now.',
         usedWeb: false,
      };
      return Response.json(res, { status: 400 });
   }

   try {
      const label = await callClassify(req, message);
      if (label === "NOT_ISLAMIC") {
         const res: ChatApiResponse = {
            status: "refused",
            answer: refusalForNonIslamic(),
            usedWeb: false,
         };
         return Response.json(res);
      }

      assertAiConfigured();
      const ai = createDefaultAiProvider();

      if (!webEnabled) {
         const system = buildSystemContent(SYSTEM_PROMPT, CHAT_PROMPT_NO_WEB);
         const out = await ai.chat({
            messages: [
               { role: "system", content: system },
               { role: "user", content: message },
            ],
            temperature: 0.2,
         });

         const answer = safeTrim(out.content);
         if (!answer) {
            const res: ChatApiResponse = {
               status: "error",
               answer: "Empty response from AI provider.",
               usedWeb: false,
            };
            return Response.json(res, { status: 502 });
         }

         const res: ChatApiResponse = {
            status: "ok",
            answer,
            usedWeb: false,
         };
         return Response.json(res);
      }

      const { webContext, sources } = await callSearch(req, message);

      // If web search returned insufficient results, fall back to no-web mode
      const hasUsefulWebContext = sources && sources.length > 0 && safeTrim(webContext).length >= 40;

      if (!hasUsefulWebContext) {
         // Fall back to answering without web sources
         const system = buildSystemContent(SYSTEM_PROMPT, CHAT_PROMPT_NO_WEB);
         const out = await ai.chat({
            messages: [
               { role: "system", content: system },
               { role: "user", content: message },
            ],
            temperature: 0.2,
         });

         const answer = safeTrim(out.content);
         if (!answer) {
            const res: ChatApiResponse = {
               status: "error",
               answer: "Empty response from AI provider.",
               usedWeb: false,
            };
            return Response.json(res, { status: 502 });
         }

         const res: ChatApiResponse = {
            status: "ok",
            answer,
            usedWeb: false, // Indicate that web was not actually used
         };
         return Response.json(res);
      }

      const system = buildSystemContent(SYSTEM_PROMPT, CHAT_PROMPT_WITH_WEB);
      const out = await ai.chat({
         messages: [
            { role: "system", content: system },
            { role: "system", content: webContext },
            { role: "user", content: message },
         ],
         temperature: 0.1,
      });

      const answer = safeTrim(out.content);
      if (!answer) {
         const res: ChatApiResponse = {
            status: "error",
            answer: "Empty response from AI provider.",
            usedWeb: true,
         };
         return Response.json(res, { status: 502 });
      }

      const res: ChatApiResponse = {
         status: "ok",
         answer,
         sources,
         usedWeb: true,
      };
      return Response.json(res);
   } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error.";
      const res: ChatApiResponse = {
         status: "error",
         answer: message,
         usedWeb: false,
      };
      return Response.json(res, { status: 500 });
   }
}
