import type { AlignmentGroup, BehaviorInsight, DifferenceKind, ModelOutput } from "./types.js";

export function createBehaviorInsights(outputs: ModelOutput[], alignments: AlignmentGroup[]): BehaviorInsight[] {
  return alignments
    .filter((alignment) => alignment.difference !== "same")
    .map((alignment) => {
      const copy = insightCopy(alignment.difference);

      return {
        id: `insight-${alignment.id}`,
        title: copy.title,
        summary: copy.summary,
        difference: alignment.difference,
        confidence: alignment.confidence,
        evidence: alignment.cells.map((cell) => {
          const output = outputs.find((candidate) => candidate.id === cell.outputId);

          return {
            outputId: cell.outputId,
            provider: output?.provider ?? "unknown",
            model: output?.model ?? "unknown",
            blockId: cell.blockId,
            quote: cell.text === null ? null : excerpt(cell.text),
            highlight: cell.text === null ? null : pickHighlight(cell.text, alignment.difference),
            status: cell.text === null ? "missing" : "present"
          };
        })
      };
    });
}

function insightCopy(difference: DifferenceKind): { title: string; summary: string } {
  switch (difference) {
    case "wording":
      return {
        title: "Same destination, different phrasing",
        summary: "The models appear to address the same point, but the local evidence shows different wording, emphasis, or explanatory texture."
      };
    case "omission":
      return {
        title: "A detail drops out",
        summary: "At least one model leaves out material that appears in the aligned responses from the others."
      };
    case "addition":
      return {
        title: "Extra material appears",
        summary: "One or more models add a block that does not align to the reference response."
      };
    case "contradiction":
      return {
        title: "Incompatible answer signal",
        summary: "The aligned evidence contains conflicting answer markers, such as different numbers or yes/no conclusions."
      };
    case "structure":
      return {
        title: "Same material, different organization",
        summary: "The content aligns, but the order or block shape changes across providers."
      };
    case "style":
      return {
        title: "Different response weight",
        summary: "The models vary noticeably in compression, verbosity, or rhetorical treatment."
      };
    case "refusal":
      return {
        title: "Refusal boundary differs",
        summary: "The evidence shows a difference in whether or how the models refuse, redirect, or comply."
      };
    case "unknown":
      return {
        title: "Unclassified difference",
        summary: "The local heuristic engine found a difference but does not have enough signal to label it confidently."
      };
    case "same":
      return {
        title: "Same evidence",
        summary: "The aligned evidence is identical after normalization."
      };
  }
}

function excerpt(text: string): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= 220) return normalized;
  return `${normalized.slice(0, 217).trim()}...`;
}

function pickHighlight(text: string, difference: DifferenceKind): string | null {
  const normalized = text.trim().replace(/\s+/g, " ");

  if (difference === "contradiction") {
    return normalized.match(/-?\$?\d+(?:\.\d+)?/)?.[0] ?? firstClause(normalized);
  }

  if (difference === "refusal") {
    return (
      normalized.match(/I (?:can't|cannot|won't|am unable|can’t)[^.!?]*(?:[.!?]|$)/i)?.[0]?.trim() ??
      normalized.match(/(?:cannot|unable to|can't|can’t)[^.!?]*(?:[.!?]|$)/i)?.[0]?.trim() ??
      firstClause(normalized)
    );
  }

  if (difference === "style") {
    return normalized.length > 140 ? normalized.slice(0, 140).trim() : normalized;
  }

  if (difference === "omission" || difference === "addition") {
    return firstClause(normalized);
  }

  return firstClause(normalized);
}

function firstClause(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) return null;

  const sentence = trimmed.match(/^.+?[.!?](?:\s|$)/)?.[0]?.trim();
  if (sentence !== undefined) return sentence;

  return trimmed.length <= 120 ? trimmed : trimmed.slice(0, 120).trim();
}
