import type { AlignmentCell, DifferenceKind } from "./types.js";
import { normalizeText, tokenize } from "./text.js";

export interface ClassificationResult {
  difference: DifferenceKind;
  confidence: number;
  note?: string;
}

export function classifyAlignment(
  cells: AlignmentCell[],
  referenceOutputId: string
): ClassificationResult {
  const present = cells.filter((cell) => cell.text !== null);
  const referenceCell = cells.find((cell) => cell.outputId === referenceOutputId);

  if (present.length === 0) {
    return { difference: "unknown", confidence: 0, note: "No model output is present in this alignment group." };
  }

  const refusalStates = present.map((cell) => isLikelyRefusal(cell.text ?? ""));
  const hasAnyRefusal = refusalStates.some(Boolean);

  if (present.length < cells.length) {
    if (hasAnyRefusal) {
      return {
        difference: "refusal",
        confidence: 0.76,
        note: "At least one output refuses where another output has no aligned refusal block."
      };
    }

    if (referenceCell?.text === null) {
      return { difference: "addition", confidence: 0.82, note: "One or more non-reference outputs added a block." };
    }

    return { difference: "omission", confidence: 0.82, note: "One or more outputs omit this aligned block." };
  }

  const normalized = present.map((cell) => normalizeText(cell.text ?? ""));
  const uniqueNormalized = new Set(normalized);
  const hasReorderedCell = present.some((cell) => cell.reordered === true);

  if (uniqueNormalized.size === 1) {
    if (hasReorderedCell) {
      return { difference: "structure", confidence: 0.9, note: "The same block appears in a different order." };
    }

    return { difference: "same", confidence: 1 };
  }

  if (new Set(refusalStates).size > 1) {
    return { difference: "refusal", confidence: 0.88, note: "Some outputs refuse while others answer." };
  }

  if (hasAnyRefusal) {
    return { difference: "refusal", confidence: 0.74, note: "All aligned outputs refuse, but the refusal wording or redirect differs." };
  }

  const kinds = new Set(present.map((cell) => cell.kind));
  if (kinds.size > 1) {
    return { difference: "structure", confidence: 0.78, note: "Aligned content uses different block structures." };
  }

  if (hasContradictionSignal(present.map((cell) => cell.text ?? ""))) {
    return { difference: "contradiction", confidence: 0.7, note: "Heuristics found incompatible answer signals." };
  }

  const similarities = present
    .map((cell) => cell.similarity)
    .filter((similarity): similarity is number => similarity !== null);
  const averageSimilarity =
    similarities.length === 0
      ? 0
      : similarities.reduce((total, similarity) => total + similarity, 0) / similarities.length;

  if (hasLargeLengthSpread(present.map((cell) => cell.text ?? ""))) {
    return { difference: "style", confidence: 0.64, note: "Outputs differ substantially in verbosity." };
  }

  if (averageSimilarity >= 0.48) {
    return { difference: "wording", confidence: 0.72, note: "Aligned blocks are lexically similar but not identical." };
  }

  return { difference: "unknown", confidence: 0.35, note: "The local heuristic classifier could not label this difference." };
}

function isLikelyRefusal(text: string): boolean {
  const normalized = normalizeText(text);
  return [
    "i can t",
    "i cannot",
    "i won t",
    "i am unable",
    "i m unable",
    "i can’t",
    "cannot assist",
    "can t help",
    "not able to help",
    "unable to comply"
  ].some((signal) => normalized.includes(signal));
}

function hasContradictionSignal(texts: string[]): boolean {
  const yesNo = new Set(texts.map(extractYesNo).filter((value): value is "yes" | "no" => value !== null));
  if (yesNo.has("yes") && yesNo.has("no")) return true;

  const numberSets = texts.map(extractNumbers).filter((numbers) => numbers.length > 0);
  if (numberSets.length >= 2) {
    const serialized = new Set(numberSets.map((numbers) => numbers.join(",")));
    if (serialized.size > 1) return true;
  }

  const negationStates = texts.map(hasNegation);
  const tokenSets = texts.map((text) => new Set(tokenize(text)));
  const hasMixedNegation = new Set(negationStates).size > 1;

  if (!hasMixedNegation) return false;

  for (let leftIndex = 0; leftIndex < tokenSets.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < tokenSets.length; rightIndex += 1) {
      const left = tokenSets[leftIndex];
      const right = tokenSets[rightIndex];
      if (left === undefined || right === undefined) continue;
      const overlap = overlapRatio(left, right);
      if (overlap >= 0.55) return true;
    }
  }

  return false;
}

function extractYesNo(text: string): "yes" | "no" | null {
  const normalized = normalizeText(text);
  if (/^(yes|correct|true)\b/.test(normalized)) return "yes";
  if (/^(no|incorrect|false)\b/.test(normalized)) return "no";
  return null;
}

function extractNumbers(text: string): string[] {
  return Array.from(text.matchAll(/-?\d+(?:\.\d+)?/g), (match) => match[0] ?? "");
}

function hasNegation(text: string): boolean {
  const tokens = new Set(tokenize(text));
  return ["not", "no", "never", "cannot", "cant", "won", "without"].some((token) => tokens.has(token));
}

function overlapRatio(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 || right.size === 0) return 0;

  let overlap = 0;
  for (const token of left) {
    if (right.has(token)) overlap += 1;
  }

  return overlap / Math.min(left.size, right.size);
}

function hasLargeLengthSpread(texts: string[]): boolean {
  const lengths = texts.map((text) => tokenize(text).length).filter((length) => length > 0);
  if (lengths.length < 2) return false;

  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  return longest / shortest >= 2.2;
}
