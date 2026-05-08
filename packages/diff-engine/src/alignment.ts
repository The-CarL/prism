import { classifyAlignment } from "./classifier.js";
import { blockSimilarity } from "./similarity.js";
import type { AlignmentCell, AlignmentGroup, ModelOutput, ParsedBlock } from "./types.js";

const MATCH_THRESHOLD = 0.32;

interface SlotCell {
  block: ParsedBlock;
  similarity: number;
  reordered: boolean;
}

interface AlignmentSlot {
  referenceIndex: number | null;
  sortKey: number;
  cells: Map<string, SlotCell>;
}

interface BlockMatch {
  candidateIndex: number;
  referenceIndex: number;
  similarity: number;
}

export function alignBlocks(outputs: ModelOutput[], blocks: ParsedBlock[], referenceOutputId: string): AlignmentGroup[] {
  const referenceBlocks = blocksForOutput(blocks, referenceOutputId);
  const slots: AlignmentSlot[] = referenceBlocks.map((block) => ({
    referenceIndex: block.ordinal,
    sortKey: block.ordinal * 10,
    cells: new Map([[referenceOutputId, { block, similarity: 1, reordered: false }]])
  }));

  const slotByReferenceIndex = new Map(
    slots.flatMap((slot) => (slot.referenceIndex === null ? [] : [[slot.referenceIndex, slot] as const]))
  );

  for (const output of outputs) {
    if (output.id === referenceOutputId) continue;

    const candidateBlocks = blocksForOutput(blocks, output.id);
    const matches = matchBlocks(referenceBlocks, candidateBlocks);
    const hasReorderedBlocks = hasReorderedMatches(matches);

    for (const match of matches) {
      const slot = slotByReferenceIndex.get(match.referenceIndex);
      const block = candidateBlocks[match.candidateIndex];
      if (slot === undefined || block === undefined) continue;
      slot.cells.set(output.id, {
        block,
        similarity: match.similarity,
        reordered: hasReorderedBlocks
      });
    }

    const matchedCandidateIndexes = new Set(matches.map((match) => match.candidateIndex));
    const insertionSlots = createInsertionSlots(output.id, candidateBlocks, matches);
    for (const slot of insertionSlots) {
      slots.push(slot);
    }

    for (const block of candidateBlocks) {
      if (matchedCandidateIndexes.has(block.ordinal)) continue;
      if (insertionSlots.some((slot) => slot.cells.get(output.id)?.block.id === block.id)) continue;

      slots.push({
        referenceIndex: null,
        sortKey: 10000 + block.ordinal,
        cells: new Map([[output.id, { block, similarity: 1, reordered: false }]])
      });
    }
  }

  return mergeInsertionSlots(slots)
    .map((slot, index) => createAlignmentGroup(slot, outputs, referenceOutputId, index));
}

function blocksForOutput(blocks: ParsedBlock[], outputId: string): ParsedBlock[] {
  return blocks.filter((block) => block.outputId === outputId).sort((left, right) => left.ordinal - right.ordinal);
}

function matchBlocks(referenceBlocks: ParsedBlock[], candidateBlocks: ParsedBlock[]): BlockMatch[] {
  const candidates: BlockMatch[] = [];

  for (const referenceBlock of referenceBlocks) {
    for (const candidateBlock of candidateBlocks) {
      const similarity = blockSimilarity(referenceBlock, candidateBlock);
      if (similarity < MATCH_THRESHOLD) continue;

      candidates.push({
        candidateIndex: candidateBlock.ordinal,
        referenceIndex: referenceBlock.ordinal,
        similarity
      });
    }
  }

  const usedReferenceIndexes = new Set<number>();
  const usedCandidateIndexes = new Set<number>();
  const matches: BlockMatch[] = [];

  for (const candidate of candidates.sort(compareCandidateMatches)) {
    if (usedReferenceIndexes.has(candidate.referenceIndex) || usedCandidateIndexes.has(candidate.candidateIndex)) {
      continue;
    }

    usedReferenceIndexes.add(candidate.referenceIndex);
    usedCandidateIndexes.add(candidate.candidateIndex);
    matches.push(candidate);
  }

  return matches.sort((left, right) => left.candidateIndex - right.candidateIndex);
}

function compareCandidateMatches(left: BlockMatch, right: BlockMatch): number {
  const similarityDelta = right.similarity - left.similarity;
  if (similarityDelta !== 0) return similarityDelta;

  const leftDistance = Math.abs(left.referenceIndex - left.candidateIndex);
  const rightDistance = Math.abs(right.referenceIndex - right.candidateIndex);
  if (leftDistance !== rightDistance) return leftDistance - rightDistance;

  return left.referenceIndex - right.referenceIndex;
}

function hasReorderedMatches(matches: BlockMatch[]): boolean {
  let highestReferenceIndex = -1;

  for (const match of matches.sort((left, right) => left.candidateIndex - right.candidateIndex)) {
    if (match.referenceIndex < highestReferenceIndex) return true;
    highestReferenceIndex = Math.max(highestReferenceIndex, match.referenceIndex);
  }

  return false;
}

function createInsertionSlots(outputId: string, candidateBlocks: ParsedBlock[], matches: BlockMatch[]): AlignmentSlot[] {
  const matchedCandidateIndexes = new Set(matches.map((match) => match.candidateIndex));
  const slots: AlignmentSlot[] = [];

  for (const block of candidateBlocks) {
    if (matchedCandidateIndexes.has(block.ordinal)) continue;

    const previousMatch = [...matches]
      .filter((match) => match.candidateIndex < block.ordinal)
      .sort((left, right) => right.candidateIndex - left.candidateIndex)[0];
    const nextMatch = [...matches]
      .filter((match) => match.candidateIndex > block.ordinal)
      .sort((left, right) => left.candidateIndex - right.candidateIndex)[0];

    slots.push({
      referenceIndex: null,
      sortKey: insertionSortKey(block.ordinal, previousMatch, nextMatch),
      cells: new Map([[outputId, { block, similarity: 1, reordered: false }]])
    });
  }

  return slots;
}

function mergeInsertionSlots(slots: AlignmentSlot[]): AlignmentSlot[] {
  const ordered = [...slots].sort((left, right) => left.sortKey - right.sortKey);
  const merged: AlignmentSlot[] = [];

  for (const slot of ordered) {
    if (slot.referenceIndex !== null) {
      merged.push(slot);
      continue;
    }

    const mergeTarget = merged.find((candidate) => canMergeInsertionSlots(candidate, slot));
    if (mergeTarget === undefined) {
      merged.push(slot);
      continue;
    }

    for (const [outputId, cell] of slot.cells) {
      mergeTarget.cells.set(outputId, cell);
    }
    mergeTarget.sortKey = Math.min(mergeTarget.sortKey, slot.sortKey);
  }

  return merged.sort((left, right) => left.sortKey - right.sortKey);
}

function canMergeInsertionSlots(left: AlignmentSlot, right: AlignmentSlot): boolean {
  if (left.referenceIndex !== null || right.referenceIndex !== null) return false;
  if (Math.abs(left.sortKey - right.sortKey) > 1.25) return false;

  for (const outputId of right.cells.keys()) {
    if (left.cells.has(outputId)) return false;
  }

  const leftBlock = firstSlotBlock(left);
  const rightBlock = firstSlotBlock(right);
  if (leftBlock === undefined || rightBlock === undefined) return false;

  return blockSimilarity(leftBlock, rightBlock) >= MATCH_THRESHOLD;
}

function firstSlotBlock(slot: AlignmentSlot): ParsedBlock | undefined {
  return slot.cells.values().next().value?.block;
}

function insertionSortKey(blockOrdinal: number, previousMatch: BlockMatch | undefined, nextMatch: BlockMatch | undefined): number {
  if (previousMatch !== undefined && nextMatch !== undefined) {
    return ((previousMatch.referenceIndex + nextMatch.referenceIndex) / 2) * 10 + blockOrdinal / 100;
  }

  if (previousMatch !== undefined) {
    return previousMatch.referenceIndex * 10 + 5 + blockOrdinal / 100;
  }

  if (nextMatch !== undefined) {
    return nextMatch.referenceIndex * 10 - 5 + blockOrdinal / 100;
  }

  return 10000 + blockOrdinal;
}

function createAlignmentGroup(
  slot: AlignmentSlot,
  outputs: ModelOutput[],
  referenceOutputId: string,
  index: number
): AlignmentGroup {
  const cells: AlignmentCell[] = outputs.map((output) => {
    const slotCell = slot.cells.get(output.id);

    if (slotCell === undefined) {
      return {
        outputId: output.id,
        blockId: null,
        kind: null,
        text: null,
        ordinal: null,
        similarity: null
      };
    }

    const cell: AlignmentCell = {
      outputId: output.id,
      blockId: slotCell.block.id,
      kind: slotCell.block.kind,
      text: slotCell.block.text,
      ordinal: slotCell.block.ordinal,
      similarity: slotCell.similarity
    };

    if (slotCell.reordered) {
      cell.reordered = true;
    }

    return cell;
  });

  const classification = classifyAlignment(cells, referenceOutputId);
  const group: AlignmentGroup = {
    id: `alignment-${index + 1}`,
    cells,
    difference: classification.difference,
    confidence: classification.confidence
  };

  if (classification.note !== undefined) {
    group.note = classification.note;
  }

  return group;
}
