export type UiChatRole = "user" | "assistant";

export type UiChatMessage = {
   id: string;
   role: UiChatRole;
   content: string;
   createdAt: number; // epoch ms
   kind?: "normal" | "refusal" | "error";
};

export type UiSource = {
   title: string;
   url: string;
};
