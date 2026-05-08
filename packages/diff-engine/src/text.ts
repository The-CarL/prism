export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~>#|[\]()]|[.,;:!?'"-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  if (normalized.length === 0) return [];
  return normalized.split(" ").filter((token) => token.length > 0);
}

export function uniqueTokens(text: string): Set<string> {
  return new Set(tokenize(text));
}
