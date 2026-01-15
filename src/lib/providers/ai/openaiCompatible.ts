import type { AiChatRequest, AiChatResponse, AiProvider } from "./types";
import { env } from "@/lib/server/env";
import { postJson } from "@/lib/server/http";

type OpenAiCompatChatCompletionRequest = {
   model: string;
   messages: { role: "system" | "user" | "assistant"; content: string }[];
   temperature?: number;
};

type OpenAiCompatChatCompletionResponse = {
   choices: Array<{
      message: { role: "assistant"; content: string | null };
   }>;
};

export class OpenAiCompatibleProvider implements AiProvider {
   async chat(request: AiChatRequest): Promise<AiChatResponse> {
      if (!env.AI_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) {
         throw new Error(
            "AI provider is not configured. Set AI_BASE_URL, AI_API_KEY, and AI_MODEL."
         );
      }

      const payload: OpenAiCompatChatCompletionRequest = {
         model: env.AI_MODEL,
         messages: request.messages,
         temperature: request.temperature ?? 0.2,
      };

      const baseUrl = env.AI_BASE_URL.endsWith("/")
         ? env.AI_BASE_URL.slice(0, -1)
         : env.AI_BASE_URL;
      const url = `${baseUrl}/chat/completions`;
      const res = await postJson<
         OpenAiCompatChatCompletionResponse,
         OpenAiCompatChatCompletionRequest
      >(url, payload, {
         Authorization: `Bearer ${env.AI_API_KEY}`,
      });

      const content = res.choices?.[0]?.message?.content ?? "";
      return { content };
   }
}
