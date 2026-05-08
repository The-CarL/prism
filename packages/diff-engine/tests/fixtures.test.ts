import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { compareOutputs } from "../src/index.js";
import type { DiffFixture } from "../src/types.js";

describe("seed fixtures", () => {
  it("keeps the paraphrase fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("paraphrase.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 2,
        "blockCount": 6,
        "differences": {
          "addition": 0,
          "contradiction": 0,
          "omission": 0,
          "refusal": 0,
          "same": 0,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 2,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the contradiction fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("contradiction.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 1,
        "blockCount": 3,
        "differences": {
          "addition": 0,
          "contradiction": 1,
          "omission": 0,
          "refusal": 0,
          "same": 0,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 0,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the refusal fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("refusal.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 4,
        "blockCount": 6,
        "differences": {
          "addition": 1,
          "contradiction": 0,
          "omission": 1,
          "refusal": 2,
          "same": 0,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 0,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the omission fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("omission.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 2,
        "blockCount": 5,
        "differences": {
          "addition": 0,
          "contradiction": 0,
          "omission": 1,
          "refusal": 0,
          "same": 0,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 1,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the markdown list fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("markdown-list.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 2,
        "blockCount": 6,
        "differences": {
          "addition": 0,
          "contradiction": 0,
          "omission": 0,
          "refusal": 0,
          "same": 2,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 0,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the code fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("code.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 1,
        "blockCount": 3,
        "differences": {
          "addition": 0,
          "contradiction": 0,
          "omission": 0,
          "refusal": 0,
          "same": 0,
          "structure": 0,
          "style": 0,
          "unknown": 0,
          "wording": 1,
        },
        "outputCount": 3,
      }
    `);
  });

  it("keeps the creative writing fixture summary stable", () => {
    const artifact = compareOutputs(loadFixture("creative-writing.json"));

    expect(artifact.summary).toMatchInlineSnapshot(`
      {
        "alignmentCount": 1,
        "blockCount": 3,
        "differences": {
          "addition": 0,
          "contradiction": 0,
          "omission": 0,
          "refusal": 0,
          "same": 0,
          "structure": 0,
          "style": 1,
          "unknown": 0,
          "wording": 0,
        },
        "outputCount": 3,
      }
    `);
  });
});

function loadFixture(name: string): DiffFixture {
  const url = new URL(`../fixtures/${name}`, import.meta.url);
  return JSON.parse(readFileSync(url, "utf8")) as DiffFixture;
}
