import { env } from "@/lib/server/env";

export function assertAiConfigured(): void {
   if (!env.AI_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) {
      throw new Error(
         "AI provider is not configured. Set AI_BASE_URL, AI_API_KEY, and AI_MODEL."
      );
   }
}

export function assertSearchCapabilityConfigured(): void {
   // /api/search can fall back to DuckDuckGo Instant Answer without a key.
   // If you want consistent results, configure SerpAPI.
   // This function exists to keep validation centralized.
   void env;
}
