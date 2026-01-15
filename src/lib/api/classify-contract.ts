export type ClassifyApiRequest = {
   message: string;
   language?: "en";
};

export type ClassifyLabel = "ISLAMIC" | "NOT_ISLAMIC";

export type ClassifyApiResponse =
   | {
        status: "ok";
        label: ClassifyLabel;
     }
   | {
        status: "error";
        error: string;
     };
