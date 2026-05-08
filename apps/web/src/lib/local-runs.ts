import type { ComparisonArtifact } from "@prism/diff-engine";
import type { ProviderPromptFailure } from "@prism/providers";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { AIComparisonAnalysis } from "./ai-analysis";

export interface SavedWorkbenchRun {
  id: string;
  prompt: string;
  createdAt: string;
  artifact: ComparisonArtifact;
  failures: ProviderPromptFailure[];
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
}

export interface SavedWorkbenchRunSummary {
  id: string;
  prompt: string;
  createdAt: string;
  outputCount: number;
  insightCount: number;
  failureCount: number;
}

type SaveWorkbenchRunInput = Omit<SavedWorkbenchRun, "id" | "createdAt" | "analysis" | "analysisFailure"> & {
  analysis?: AIComparisonAnalysis | null;
  analysisFailure?: string | null;
};

const RUNS_DIR = join(process.cwd(), ".prism-data", "runs");

export async function saveWorkbenchRun(input: SaveWorkbenchRunInput): Promise<SavedWorkbenchRun> {
  const createdAt = new Date().toISOString();
  const run: SavedWorkbenchRun = {
    id: `run_${Date.now()}_${randomUUID().slice(0, 8)}`,
    createdAt,
    ...input,
    analysis: input.analysis ?? null,
    analysisFailure: input.analysisFailure ?? null
  };

  await ensureRunsDir();
  await writeFile(runPath(run.id), `${JSON.stringify(run, null, 2)}\n`, "utf8");
  return run;
}

export async function getWorkbenchRun(id: string): Promise<SavedWorkbenchRun | null> {
  if (!isSafeRunId(id)) return null;

  try {
    const raw = await readFile(runPath(id), "utf8");
    return normalizeRun(JSON.parse(raw) as SavedWorkbenchRun);
  } catch {
    return null;
  }
}

export async function listWorkbenchRuns(): Promise<SavedWorkbenchRunSummary[]> {
  await ensureRunsDir();

  const files = await readdir(RUNS_DIR);
  const runs = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        const raw = await readFile(join(RUNS_DIR, file), "utf8");
        return summarizeRun(normalizeRun(JSON.parse(raw) as SavedWorkbenchRun));
      })
  );

  return runs.sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

function normalizeRun(run: SavedWorkbenchRun): SavedWorkbenchRun {
  return {
    ...run,
    analysis: run.analysis ?? null,
    analysisFailure: run.analysisFailure ?? null
  };
}

function summarizeRun(run: SavedWorkbenchRun): SavedWorkbenchRunSummary {
  return {
    id: run.id,
    prompt: run.prompt,
    createdAt: run.createdAt,
    outputCount: run.artifact.summary.outputCount,
    insightCount: run.artifact.insights.length,
    failureCount: run.failures.length
  };
}

async function ensureRunsDir(): Promise<void> {
  await mkdir(RUNS_DIR, { recursive: true });
}

function runPath(id: string): string {
  return join(RUNS_DIR, `${id}.json`);
}

function isSafeRunId(id: string): boolean {
  return /^run_\d+_[a-f0-9-]+$/.test(id);
}
