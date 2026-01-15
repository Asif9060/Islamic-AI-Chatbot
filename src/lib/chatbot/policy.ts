import { safeTrim } from "@/lib/shared/text";
import { SYSTEM_PROMPT } from "@/lib/prompts/islamic";

export type PolicyDecision =
   | { allow: true }
   | {
        allow: false;
        refusal: string;
     };

const islamKeywords = [
   "allah",
   "quran",
   "qur\u2019an",
   "hadith",
   "sunnah",
   "fiqh",
   "fatwa",
   "salah",
   "salat",
   "zakat",
   "zakah",
   "hajj",
   "umrah",
   "ramadan",
   "fast",
   "wudu",
   "ghusl",
   "halal",
   "haram",
   "imam",
   "masjid",
   "mosque",
   "dua",
   "dhikr",
   "tawhid",
   "aqeedah",
   "aqidah",
   "shirk",
   "prophet",
   "muhammad",
   "pbuh",
   "peace be upon him",
   "sahabah",
   "companions",
];

export function isIslamRelated(text: string): boolean {
   const t = safeTrim(text).toLowerCase();
   if (t.length === 0) return false;

   for (const kw of islamKeywords) {
      if (t.includes(kw)) return true;
   }

   // A small heuristic: common Islamic question forms without explicit keywords.
   if (/(is it halal|is it haram|can i pray|how to pray|how to make wudu)/i.test(t)) {
      return true;
   }

   return false;
}

export function evaluateUserMessagePolicy(userText: string): PolicyDecision {
   const t = safeTrim(userText);

   if (!isIslamRelated(t)) {
      return {
         allow: false,
         refusal:
            "I can only answer Islam-related questions (Qur’an, Sunnah, worship, manners, basic fiqh).\n\nPlease rephrase your question in an Islamic context—for example: ‘From an Islamic perspective, what is the ruling/etiquette on …?’",
      };
   }

   return { allow: true };
}

export function evaluateAssistantOutputPolicy(outputText: string): PolicyDecision {
   const t = safeTrim(outputText);
   if (t.length === 0) {
      return { allow: false, refusal: "I could not generate a response." };
   }

   // The assistant may include general language, but if it appears fully unrelated, block it.
   if (!isIslamRelated(t)) {
      return {
         allow: false,
         refusal:
            "I can only provide Islam-related answers. Please ask an Islam-related question.",
      };
   }

   return { allow: true };
}

export function islamicSystemPrompt(options: { useWebSearch: boolean }): string {
   // Kept for backwards compatibility with existing engine code.
   // The prompt itself encodes the rule: use web context only when provided.
   void options;
   return SYSTEM_PROMPT;
}
