export type {
  AlignmentCell,
  AlignmentGroup,
  BehaviorInsight,
  BlockKind,
  CompareOutputsInput,
  ComparisonArtifact,
  DifferenceSummary,
  DifferenceKind,
  DiffFixture,
  InsightEvidence,
  ModelOutput,
  ModelProvider,
  ParsedBlock
} from "./types.js";

export { alignBlocks } from "./alignment.js";
export { classifyAlignment } from "./classifier.js";
export type { EmbeddingProvider, EmbeddingVector, SemanticSimilarityProvider } from "./embedding.js";
export { createBehaviorInsights } from "./insights.js";
export { parseOutputBlocks } from "./parser.js";
export { blockSimilarity } from "./similarity.js";

import { alignBlocks } from "./alignment.js";
import { createBehaviorInsights } from "./insights.js";
import { parseOutputBlocks } from "./parser.js";
import type {
  CompareOutputsInput,
  ComparisonArtifact,
  DifferenceKind,
  DifferenceSummary
} from "./types.js";

export function compareOutputs(input: CompareOutputsInput): ComparisonArtifact {
  const blocks = input.outputs.flatMap((output) => parseOutputBlocks(output.id, output.text));
  const referenceOutputId = input.referenceOutputId ?? input.outputs[0]?.id;
  const alignments = referenceOutputId === undefined ? [] : alignBlocks(input.outputs, blocks, referenceOutputId);
  const insights = createBehaviorInsights(input.outputs, alignments);
  const summary = summarize(input.outputs.length, blocks.length, alignments.map((alignment) => alignment.difference));

  return {
    schemaVersion: "0.1",
    prompt: input.prompt,
    outputs: input.outputs,
    blocks,
    alignments,
    insights,
    summary,
    createdAt: input.createdAt ?? new Date().toISOString()
  };
}

function summarize(outputCount: number, blockCount: number, differences: DifferenceKind[]): DifferenceSummary {
  const counts: Record<DifferenceKind, number> = {
    same: 0,
    wording: 0,
    omission: 0,
    addition: 0,
    contradiction: 0,
    structure: 0,
    style: 0,
    refusal: 0,
    unknown: 0
  };

  for (const difference of differences) {
    counts[difference] += 1;
  }

  return {
    outputCount,
    blockCount,
    alignmentCount: differences.length,
    differences: counts
  };
}
