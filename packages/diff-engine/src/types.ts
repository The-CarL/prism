export type ModelProvider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "xai"
  | "deepseek"
  | "unknown";

export type BlockKind =
  | "heading"
  | "paragraph"
  | "list"
  | "code"
  | "table"
  | "quote"
  | "unknown";

export type DifferenceKind =
  | "same"
  | "wording"
  | "omission"
  | "addition"
  | "contradiction"
  | "structure"
  | "style"
  | "refusal"
  | "unknown";

export interface ModelOutput {
  id: string;
  provider: ModelProvider;
  model: string;
  text: string;
  metadata?: Record<string, unknown>;
}

export interface ParsedBlock {
  id: string;
  outputId: string;
  kind: BlockKind;
  text: string;
  normalizedText: string;
  ordinal: number;
  tokenCount: number;
}

export interface AlignmentCell {
  outputId: string;
  blockId: string | null;
  kind: BlockKind | null;
  text: string | null;
  ordinal: number | null;
  similarity: number | null;
  reordered?: boolean;
}

export interface InsightEvidence {
  outputId: string;
  provider: ModelProvider;
  model: string;
  blockId: string | null;
  quote: string | null;
  highlight: string | null;
  status: "present" | "missing";
}

export interface BehaviorInsight {
  id: string;
  title: string;
  summary: string;
  difference: DifferenceKind;
  confidence: number;
  evidence: InsightEvidence[];
}

export interface DifferenceSummary {
  outputCount: number;
  blockCount: number;
  alignmentCount: number;
  differences: Record<DifferenceKind, number>;
}

export interface AlignmentGroup {
  id: string;
  cells: AlignmentCell[];
  difference: DifferenceKind;
  confidence: number;
  note?: string;
}

export interface ComparisonArtifact {
  schemaVersion: "0.1";
  prompt: string;
  outputs: ModelOutput[];
  blocks: ParsedBlock[];
  alignments: AlignmentGroup[];
  insights: BehaviorInsight[];
  summary: DifferenceSummary;
  createdAt: string;
}

export interface CompareOutputsInput {
  prompt: string;
  outputs: ModelOutput[];
  createdAt?: string;
  referenceOutputId?: string;
}

export interface DiffFixture {
  prompt: string;
  outputs: ModelOutput[];
  createdAt?: string;
}
