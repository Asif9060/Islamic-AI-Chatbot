type RequestOptions = {
   headers?: Record<string, string>;
   timeoutMs?: number;
};

function withTimeout(signal: AbortSignal | undefined, timeoutMs: number | undefined) {
   if (!timeoutMs || timeoutMs <= 0) return { signal, cleanup: () => {} };

   const controller = new AbortController();
   const timeout = setTimeout(() => controller.abort(), timeoutMs);

   if (!signal) {
      return {
         signal: controller.signal,
         cleanup: () => clearTimeout(timeout),
      };
   }

   const onAbort = () => controller.abort();
   signal.addEventListener("abort", onAbort);

   return {
      signal: controller.signal,
      cleanup: () => {
         clearTimeout(timeout);
         signal.removeEventListener("abort", onAbort);
      },
   };
}

export async function getJson<T>(url: string, options: RequestOptions = {}): Promise<T> {
   const { signal, cleanup } = withTimeout(undefined, options.timeoutMs);
   try {
      const res = await fetch(url, {
         method: "GET",
         headers: {
            accept: "application/json",
            ...(options.headers ?? {}),
         },
         signal,
      });

      if (!res.ok) {
         const body = await res.text().catch(() => "");
         throw new Error(`HTTP ${res.status} from ${url}${body ? `: ${body}` : ""}`);
      }

      return (await res.json()) as T;
   } finally {
      cleanup();
   }
}

export async function postJson<TRes, TReq>(
   url: string,
   body: TReq,
   headers: Record<string, string> = {}
): Promise<TRes> {
   const res = await fetch(url, {
      method: "POST",
      headers: {
         accept: "application/json",
         "content-type": "application/json",
         ...headers,
      },
      body: JSON.stringify(body),
   });

   if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} from ${url}${text ? `: ${text}` : ""}`);
   }

   return (await res.json()) as TRes;
}
