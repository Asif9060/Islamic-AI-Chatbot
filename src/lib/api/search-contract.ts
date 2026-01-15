export type SearchApiRequest = {
   question: string;
   language?: "en";
};

export type SearchApiSource = {
   title: string;
   url: string;
   snippet?: string;
};

export type SearchApiResponse =
   | {
        status: "ok";
        query: string;
        webContext: string;
        sources: SearchApiSource[];
     }
   | {
        status: "error";
        error: string;
     };
