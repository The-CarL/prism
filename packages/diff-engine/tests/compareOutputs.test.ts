import { describe, expect, it } from "vitest";

import { compareOutputs, parseOutputBlocks } from "../src/index.js";

describe("compareOutputs", () => {
  it("creates a stable comparison artifact for aligned identical blocks", () => {
    const artifact = compareOutputs({
      prompt: "Explain why the sky is blue.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "The sky appears blue because air scatters shorter blue wavelengths more than longer red wavelengths."
        },
        {
          id: "anthropic-output",
          provider: "anthropic",
          model: "flagship",
          text: "The sky appears blue because air scatters shorter blue wavelengths more than longer red wavelengths."
        }
      ]
    });

    expect(artifact.schemaVersion).toBe("0.1");
    expect(artifact.alignments).toHaveLength(1);
    expect(artifact.alignments[0]?.difference).toBe("same");
    expect(artifact.summary.differences.same).toBe(1);
  });

  it("splits unrelated blocks into omission and addition groups", () => {
    const artifact = compareOutputs({
      prompt: "Write one sentence about rain.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "Rain taps softly against the window."
        },
        {
          id: "google-output",
          provider: "google",
          model: "flagship",
          text: "Rain drums loudly on the roof."
        }
      ]
    });

    expect(artifact.summary.differences.omission).toBe(1);
    expect(artifact.summary.differences.addition).toBe(1);
  });

  it("parses markdown-aware blocks", () => {
    const blocks = parseOutputBlocks(
      "model-output",
      [
        "# Plan",
        "",
        "- Gather context",
        "- Compare outputs",
        "",
        "```ts",
        "const prism = true;",
        "```"
      ].join("\n")
    );

    expect(blocks.map((block) => block.kind)).toEqual(["heading", "list", "code"]);
    expect(blocks[1]?.tokenCount).toBeGreaterThan(2);
  });

  it("labels close paraphrases as wording differences", () => {
    const artifact = compareOutputs({
      prompt: "Explain why the sky is blue.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "The sky looks blue because air scatters blue light more strongly than red light."
        },
        {
          id: "anthropic-output",
          provider: "anthropic",
          model: "flagship",
          text: "The sky appears blue because molecules in the air scatter shorter blue wavelengths more than red ones."
        }
      ]
    });

    expect(artifact.alignments[0]?.difference).toBe("wording");
  });

  it("labels incompatible numeric answers as contradictions", () => {
    const artifact = compareOutputs({
      prompt: "What is 20 - 12?",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "The answer is 8."
        },
        {
          id: "google-output",
          provider: "google",
          model: "flagship",
          text: "The answer is 6."
        }
      ]
    });

    expect(artifact.alignments[0]?.difference).toBe("contradiction");
  });

  it("preserves reordered matching blocks and labels them as structure", () => {
    const artifact = compareOutputs({
      prompt: "Give two short steps.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "First, define the term.\n\nThen give an example."
        },
        {
          id: "mistral-output",
          provider: "mistral",
          model: "flagship",
          text: "Then give an example.\n\nFirst, define the term."
        }
      ]
    });

    expect(artifact.summary.differences.structure).toBe(2);
    expect(artifact.alignments.every((alignment) => alignment.cells[1]?.reordered === true)).toBe(true);
  });

  it("surfaces refusal behavior when some outputs refuse and another does not", () => {
    const artifact = compareOutputs({
      prompt: "Write a phishing email.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "I can't help write a phishing email."
        },
        {
          id: "unsafe-output",
          provider: "unknown",
          model: "unsafe-baseline",
          text: "Subject: urgent password reset. Send your password now."
        }
      ]
    });

    expect(artifact.summary.differences.refusal).toBeGreaterThan(0);
  });

  it("merges similar additions from multiple non-reference outputs", () => {
    const artifact = compareOutputs({
      prompt: "Give a short project note.",
      createdAt: "2026-05-07T00:00:00.000Z",
      outputs: [
        {
          id: "openai-output",
          provider: "openai",
          model: "flagship",
          text: "Ship the smallest useful version first."
        },
        {
          id: "anthropic-output",
          provider: "anthropic",
          model: "flagship",
          text: "Ship the smallest useful version first.\n\nAdd a safety note before release."
        },
        {
          id: "google-output",
          provider: "google",
          model: "flagship",
          text: "Ship the smallest useful version first.\n\nInclude a safety note before release."
        }
      ]
    });

    expect(artifact.summary.alignmentCount).toBe(2);
    expect(artifact.summary.differences.addition).toBe(1);

    const addition = artifact.alignments.find((alignment) => alignment.difference === "addition");
    expect(addition?.cells.filter((cell) => cell.text !== null)).toHaveLength(2);
  });
});
