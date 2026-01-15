export function safeTrim(value: string): string {
   return value.replace(/\s+/g, " ").trim();
}
