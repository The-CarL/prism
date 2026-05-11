import {
  createGalleryExhibitDraft,
  promptCategories,
  type GalleryProviderNote,
  type PromptCategory,
} from "@prism/prompt-library";
import { NextResponse } from "next/server";

import { requireAdminAccess } from "../../../../lib/api-access";
import {
  listExhibitDrafts,
  saveExhibitDraft,
} from "../../../../lib/local-admin-store";

export const runtime = "nodejs";

interface CreateExhibitDraftRequest {
  title?: unknown;
  category?: unknown;
  prompt?: unknown;
  observation?: unknown;
  tags?: unknown;
  providerNotes?: unknown;
}

export async function GET() {
  const forbidden = await requireAdminAccess();
  if (forbidden !== null) return forbidden;

  return NextResponse.json({
    drafts: await listExhibitDrafts(),
  });
}

export async function POST(request: Request) {
  const forbidden = await requireAdminAccess();
  if (forbidden !== null) return forbidden;

  const body = (await request
    .json()
    .catch(() => null)) as CreateExhibitDraftRequest | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const category =
    typeof body?.category === "string" && isPromptCategory(body.category)
      ? body.category
      : "interpersonal-advice";
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  const observation =
    typeof body?.observation === "string" ? body.observation.trim() : "";
  const tags = parseTags(body?.tags);
  const providerNotes = parseProviderNotes(body?.providerNotes);

  if (title.length === 0 || prompt.length === 0 || observation.length === 0) {
    return NextResponse.json(
      { error: "title, prompt, and observation are required." },
      { status: 400 },
    );
  }

  const draft = await saveExhibitDraft(
    createGalleryExhibitDraft({
      title,
      category,
      prompt,
      observation,
      tags,
      providerNotes,
    }),
  );

  return NextResponse.json({ draft }, { status: 201 });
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

function parseProviderNotes(value: unknown): GalleryProviderNote[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((note) => {
    if (typeof note !== "object" || note === null) return [];

    const candidate = note as Partial<
      Record<keyof GalleryProviderNote, unknown>
    >;
    const provider =
      typeof candidate.provider === "string" ? candidate.provider : "";
    const title =
      typeof candidate.title === "string" ? candidate.title.trim() : "";
    const summary =
      typeof candidate.summary === "string" ? candidate.summary.trim() : "";

    if (
      !isGalleryProvider(provider) ||
      title.length === 0 ||
      summary.length === 0
    )
      return [];

    return [
      {
        provider,
        title,
        summary,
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
