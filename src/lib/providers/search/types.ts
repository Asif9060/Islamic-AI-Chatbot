export type WebSearchResult = {
   title: string;
   url: string;
   snippet?: string;
};

export type WebSearchRequest = {
   query: string;
   maxResults?: number;
};

export interface WebSearchProvider {
   search(request: WebSearchRequest): Promise<WebSearchResult[]>;
}
