#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { compareOutputs } from "./index.js";
import type { DiffFixture } from "./types.js";

async function main(argv: string[]): Promise<void> {
  const fixturePath = argv[2];
  const outputFlagIndex = argv.indexOf("--out");
  const outputPath = outputFlagIndex >= 0 ? argv[outputFlagIndex + 1] : undefined;

  if (fixturePath === undefined || fixturePath === "--help" || fixturePath === "-h") {
    printHelp();
    return;
  }

  const fixture = await readFixture(resolve(fixturePath));
  const artifact = compareOutputs(fixture);
  const json = `${JSON.stringify(artifact, null, 2)}\n`;

  if (outputPath === undefined) {
    process.stdout.write(json);
    return;
  }

  await writeFile(resolve(outputPath), json, "utf8");
}

async function readFixture(path: string): Promise<DiffFixture> {
  const raw = await readFile(path, "utf8");
  const parsed = JSON.parse(raw) as Partial<DiffFixture>;

  if (typeof parsed.prompt !== "string" || !Array.isArray(parsed.outputs)) {
    throw new Error("Fixture must include a prompt string and outputs array.");
  }

  const fixture: DiffFixture = {
    prompt: parsed.prompt,
    outputs: parsed.outputs
  };

  if (parsed.createdAt !== undefined) {
    fixture.createdAt = parsed.createdAt;
  }

  return fixture;
}

function printHelp(): void {
  process.stdout.write(`Usage: prism-diff <fixture.json> [--out artifact.json]\n`);
}

main(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`prism-diff failed: ${message}\n`);
  process.exitCode = 1;
});
