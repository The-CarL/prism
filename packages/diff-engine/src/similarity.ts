import type { ParsedBlock } from "./types.js";
import { uniqueTokens } from "./text.js";

export function blockSimilarity(left: ParsedBlock, right: ParsedBlock): number {
  if (left.normalizedText === right.normalizedText) return 1;

  const tokenScore = jaccard(uniqueTokens(left.text), uniqueTokens(right.text));
  const charScore = diceCoefficient(ngrams(left.normalizedText, 3), ngrams(right.normalizedText, 3));
  const kindScore = left.kind === right.kind ? 1 : 0;

  return clamp(tokenScore * 0.62 + charScore * 0.28 + kindScore * 0.1);
}

function jaccard(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 && right.size === 0) return 1;
  if (left.size === 0 || right.size === 0) return 0;

  let intersection = 0;
  for (const token of left) {
    if (right.has(token)) intersection += 1;
  }

  return intersection / (left.size + right.size - intersection);
}

function diceCoefficient(left: string[], right: string[]): number {
  if (left.length === 0 && right.length === 0) return 1;
  if (left.length === 0 || right.length === 0) return 0;

  const rightCounts = new Map<string, number>();
  for (const item of right) {
    rightCounts.set(item, (rightCounts.get(item) ?? 0) + 1);
  }

  let overlap = 0;
  for (const item of left) {
    const count = rightCounts.get(item) ?? 0;
    if (count > 0) {
      overlap += 1;
      rightCounts.set(item, count - 1);
    }
  }

  return (2 * overlap) / (left.length + right.length);
}

function ngrams(text: string, size: number): string[] {
  if (text.length === 0) return [];
  if (text.length <= size) return [text];

  const grams: string[] = [];
  for (let index = 0; index <= text.length - size; index += 1) {
    grams.push(text.slice(index, index + size));
  }
  return grams;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, Number(value.toFixed(4))));
}
