export type ChatApiRequest = {
   message: string;
   webEnabled: boolean;
   language: "en";
};

export type ChatApiResponse = {
   status: "ok" | "refused" | "error";
   answer: string;
   sources?: { title: string; url: string }[];
   usedWeb: boolean;
};
