export type AiChatMessage = {
   role: "system" | "user" | "assistant";
   content: string;
};

export type AiChatRequest = {
   messages: AiChatMessage[];
   temperature?: number;
};

export type AiChatResponse = {
   content: string;
};

export interface AiProvider {
   chat(request: AiChatRequest): Promise<AiChatResponse>;
}
