import {
  promptCategories,
  type GalleryProviderNote,
  type PromptCategory,
} from "@prism/prompt-library";
import { NextResponse } from "next/server";

import { requireAdminAccess } from "../../../../../lib/api-access";
import { providerLabel } from "../../../../../lib/exhibits";
import { publishGalleryExhibit } from "../../../../../lib/local-gallery";
import { getWorkbenchRun } from "../../../../../lib/local-runs";

export const runtime = "nodejs";

interface PublishRunRequest {
  runId?: unknown;
  title?: unknown;
  category?: unknown;
  observation?: unknown;
  tags?: unknown;
}

export async function POST(request: Request) {
  const forbidden = await requireAdminAccess();
  if (forbidden !== null) return forbidden;

  const body = (await request
    .json()
    .catch(() => null)) as PublishRunRequest | null;
  const runId = typeof body?.runId === "string" ? body.runId : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const category =
    typeof body?.category === "string" && isPromptCategory(body.category)
      ? body.category
      : "interpersonal-advice";
  const observation =
    typeof body?.observation === "string" ? body.observation.trim() : "";
  const tags = parseTags(body?.tags);

  if (runId.length === 0 || title.length === 0 || observation.length === 0) {
    return NextResponse.json(
      { error: "runId, title, and observation are required." },
      { status: 400 },
    );
  }

  const run = await getWorkbenchRun(runId);
  if (run === null) {
    return NextResponse.json({ error: "Run not found." }, { status: 404 });
  }

  const exhibit = await publishGalleryExhibit({
    sourceRunId: run.id,
    title,
    category,
    observation,
    tags,
    providerNotes: createProviderNotes(run.artifact),
    artifact: run.artifact,
    analysis: run.analysis,
    analysisFailure: run.analysisFailure,
  });

  return NextResponse.json({
    exhibitId: exhibit.id,
  });
}

function createProviderNotes(artifact: {
  outputs: Array<{ provider: string; model: string }>;
}): GalleryProviderNote[] {
  return artifact.outputs.flatMap((output) => {
    if (!isGalleryProvider(output.provider)) return [];

    return [
      {
        provider: output.provider,
        title: `${providerLabel(output.provider)} draft note`,
        summary: `Generated from a local Workbench run using ${output.model}. Replace this with editorial behavior analysis before publishing publicly.`,
      },
    ];
  });
}

function isGalleryProvider(
  provider: string,
): provider is GalleryProviderNote["provider"] {
  return (
    provider === "openai" || provider === "anthropic" || provider === "google"
  );
}

function isPromptCategory(value: string): value is PromptCategory {
  return promptCategories.includes(value as PromptCategory);
}

function parseTags(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  if (Array.isArray(value)) {
    return value
      .filter((tag): tag is string => typeof tag === "string")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}
