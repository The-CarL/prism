import type { BlockKind, ParsedBlock } from "./types.js";
import { normalizeText, tokenize } from "./text.js";

export function parseOutputBlocks(outputId: string, text: string): ParsedBlock[] {
  const blocks: Array<{ kind: BlockKind; text: string }> = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let cursor = 0;
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const blockText = paragraph.join(" ").trim();
    if (blockText.length > 0) {
      blocks.push({ kind: "paragraph", text: blockText });
    }
    paragraph = [];
  };

  while (cursor < lines.length) {
    const line = lines[cursor] ?? "";
    const trimmed = line.trim();

    if (trimmed.length === 0) {
      flushParagraph();
      cursor += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      flushParagraph();
      const codeLines = [line];
      cursor += 1;

      while (cursor < lines.length) {
        const codeLine = lines[cursor] ?? "";
        codeLines.push(codeLine);
        cursor += 1;
        if (codeLine.trim().startsWith("```")) break;
      }

      blocks.push({ kind: "code", text: codeLines.join("\n").trim() });
      continue;
    }

    if (/^#{1,6}\s+/.test(trimmed)) {
      flushParagraph();
      blocks.push({ kind: "heading", text: trimmed });
      cursor += 1;
      continue;
    }

    if (isListLine(trimmed)) {
      flushParagraph();
      const listLines = [line];
      cursor += 1;

      while (cursor < lines.length) {
        const nextLine = lines[cursor] ?? "";
        const nextTrimmed = nextLine.trim();
        if (nextTrimmed.length === 0 || !isListLine(nextTrimmed)) break;
        listLines.push(nextLine);
        cursor += 1;
      }

      blocks.push({ kind: "list", text: listLines.join("\n").trim() });
      continue;
    }

    if (isTableLine(trimmed)) {
      flushParagraph();
      const tableLines = [line];
      cursor += 1;

      while (cursor < lines.length) {
        const nextLine = lines[cursor] ?? "";
        const nextTrimmed = nextLine.trim();
        if (nextTrimmed.length === 0 || !isTableLine(nextTrimmed)) break;
        tableLines.push(nextLine);
        cursor += 1;
      }

      blocks.push({ kind: "table", text: tableLines.join("\n").trim() });
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      const quoteLines = [line];
      cursor += 1;

      while (cursor < lines.length) {
        const nextLine = lines[cursor] ?? "";
        const nextTrimmed = nextLine.trim();
        if (nextTrimmed.length === 0 || !nextTrimmed.startsWith(">")) break;
        quoteLines.push(nextLine);
        cursor += 1;
      }

      blocks.push({ kind: "quote", text: quoteLines.join("\n").trim() });
      continue;
    }

    paragraph.push(trimmed);
    cursor += 1;
  }

  flushParagraph();

  return blocks.map((block, index) => {
    const normalizedText = normalizeText(block.text);

    return {
      id: `${outputId}-block-${index + 1}`,
      outputId,
      kind: block.kind,
      text: block.text,
      normalizedText,
      ordinal: index,
      tokenCount: tokenize(normalizedText).length
    };
  });
}

function isListLine(line: string): boolean {
  return /^([-*+]|\d+[.)])\s+/.test(line);
}

function isTableLine(line: string): boolean {
  return line.startsWith("|") && line.endsWith("|");
}
