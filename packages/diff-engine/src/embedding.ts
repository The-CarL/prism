import type { ParsedBlock } from "./types.js";

export interface EmbeddingVector {
  id: string;
  values: readonly number[];
}

export interface EmbeddingProvider {
  embedBlocks(blocks: readonly ParsedBlock[]): Promise<EmbeddingVector[]>;
}

export interface SemanticSimilarityProvider {
  compareBlocks(left: ParsedBlock, right: ParsedBlock): Promise<number>;
}
