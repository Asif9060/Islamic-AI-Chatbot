import { OpenAiCompatibleProvider } from "./openaiCompatible";
import type { AiProvider } from "./types";

export function createDefaultAiProvider(): AiProvider {
   // OpenAI-compatible keeps the project transferable across providers.
   return new OpenAiCompatibleProvider();
}

export type { AiProvider } from "./types";
