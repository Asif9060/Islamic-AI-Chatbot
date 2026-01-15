export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
   role: Exclude<ChatRole, "system">;
   content: string;
};

export type ChatbotReplyRequest = {
   userMessage: string;
   useWebSearch: boolean;
};

export type ChatbotReplyResult =
   | {
        status: "ok";
        answer: string;
        citations?: { title: string; url: string }[];
        usedWeb: boolean;
     }
   | {
        status: "refused";
        answer: string;
        usedWeb: boolean;
     };
