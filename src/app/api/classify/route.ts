import { createDefaultAiProvider } from "@/lib/providers/ai";
import { CLASSIFIER_PROMPT } from "@/lib/prompts/islamic";
import { safeTrim } from "@/lib/shared/text";
import { assertAiConfigured } from "@/lib/server/env-validate";
import type {
   ClassifyApiRequest,
   ClassifyApiResponse,
   ClassifyLabel,
} from "@/lib/api/classify-contract";

export const runtime = "nodejs";

function parseLabel(text: string): ClassifyLabel | null {
   const token = safeTrim(text)
      .toUpperCase()
      .replace(/[^A-Z_\s]/g, " ")
      .trim()
      .split(/\s+/)[0];

   if (token === "ISLAMIC" || token === "NOT_ISLAMIC") return token;
   return null;
}

export async function POST(req: Request) {
   let body: ClassifyApiRequest;
   try {
      body = (await req.json()) as ClassifyApiRequest;
   } catch {
      const res: ClassifyApiResponse = { status: "error", error: "Invalid JSON body." };
      return Response.json(res, { status: 400 });
   }

   const message = safeTrim(body.message ?? "");
   if (!message) {
      const res: ClassifyApiResponse = { status: "error", error: "message is required." };
      return Response.json(res, { status: 400 });
   }

   if (body.language && body.language !== "en") {
      const res: ClassifyApiResponse = {
         status: "error",
         error: 'Only language="en" is supported right now.',
      };
      return Response.json(res, { status: 400 });
   }

   try {
      assertAiConfigured();
      const ai = createDefaultAiProvider();
      const out = await ai.chat({
         messages: [
            { role: "system", content: CLASSIFIER_PROMPT },
            { role: "user", content: message },
         ],
         temperature: 0,
      });

      const label = parseLabel(out.content);
      if (!label) {
         const res: ClassifyApiResponse = {
            status: "error",
            error: "Classifier returned an invalid label.",
         };
         return Response.json(res, { status: 502 });
      }

      const res: ClassifyApiResponse = { status: "ok", label };
      return Response.json(res);
   } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error.";
      const res: ClassifyApiResponse = { status: "error", error: msg };
      return Response.json(res, { status: 500 });
   }
}
