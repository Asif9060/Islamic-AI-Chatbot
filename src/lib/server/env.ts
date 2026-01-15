function requireEnv(name: string, value: string | undefined): string {
   if (!value) {
      throw new Error(`Missing required environment variable: ${name}`);
   }
   return value;
}

function optionalEnv(name: string, value: string | undefined): string | undefined {
   if (value === undefined) return undefined;
   const trimmed = value.trim();
   return trimmed.length === 0 ? undefined : trimmed;
}

function optionalInt(value: string | undefined): number | undefined {
   if (!value) return undefined;
   const n = Number.parseInt(value, 10);
   return Number.isFinite(n) ? n : undefined;
}

export const env = {
   AI_BASE_URL: optionalEnv("AI_BASE_URL", process.env.AI_BASE_URL),
   AI_API_KEY: optionalEnv("AI_API_KEY", process.env.AI_API_KEY),
   AI_MODEL: optionalEnv("AI_MODEL", process.env.AI_MODEL),

   SEARXNG_URL: optionalEnv("SEARXNG_URL", process.env.SEARXNG_URL),
   SEARXNG_TIMEOUT_MS: optionalInt(process.env.SEARXNG_TIMEOUT_MS) ?? 8000,

   SERPAPI_API_KEY: optionalEnv("SERPAPI_API_KEY", process.env.SERPAPI_API_KEY),
   SERPER_API_KEY: optionalEnv("SERPER_API_KEY", process.env.SERPER_API_KEY),
};

export const requiredEnv = {
   AI_BASE_URL: () => requireEnv("AI_BASE_URL", env.AI_BASE_URL),
   AI_API_KEY: () => requireEnv("AI_API_KEY", env.AI_API_KEY),
   AI_MODEL: () => requireEnv("AI_MODEL", env.AI_MODEL),
};
