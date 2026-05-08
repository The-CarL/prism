import type { ComparisonArtifact } from "@prism/diff-engine";
import type { GalleryProviderNote, PromptCategory } from "@prism/prompt-library";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { AIComparisonAnalysis } from "./ai-analysis";
import type { Exhibit } from "./exhibits";

export interface PublishedGalleryExhibit {
  id: string;
  sourceRunId: string;
  title: string;
  category: PromptCategory;
  observation: string;
  tags: string[];
  providerNotes: GalleryProviderNote[];
  artifact: ComparisonArtifact;
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
  createdAt: string;
}

export interface PublishRunInput {
  sourceRunId: string;
  title: string;
  category: PromptCategory;
  observation: string;
  tags: string[];
  providerNotes: GalleryProviderNote[];
  artifact: ComparisonArtifact;
  analysis?: AIComparisonAnalysis | null;
  analysisFailure?: string | null;
}

const GALLERY_DIR = join(process.cwd(), ".prism-data", "gallery");

export async function publishGalleryExhibit(input: PublishRunInput): Promise<PublishedGalleryExhibit> {
  const createdAt = new Date().toISOString();
  const exhibit: PublishedGalleryExhibit = {
    id: `gallery_${Date.now()}_${slugify(input.title)}`,
    createdAt,
    ...input,
    title: input.title.trim(),
    observation: input.observation.trim(),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
    analysis: input.analysis ?? null,
    analysisFailure: input.analysisFailure ?? null
  };

  await ensureGalleryDir();
  await writeFile(exhibitPath(exhibit.id), `${JSON.stringify(exhibit, null, 2)}\n`, "utf8");
  return exhibit;
}

export async function getPublishedGalleryExhibit(id: string): Promise<Exhibit | null> {
  if (!isSafeGalleryId(id)) return null;

  try {
    const raw = await readFile(exhibitPath(id), "utf8");
    return toExhibit(JSON.parse(raw) as PublishedGalleryExhibit);
  } catch {
    return null;
  }
}

export async function listPublishedGalleryExhibits(): Promise<Exhibit[]> {
  await ensureGalleryDir();

  const files = await readdir(GALLERY_DIR);
  const exhibits = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        const raw = await readFile(join(GALLERY_DIR, file), "utf8");
        return toExhibit(JSON.parse(raw) as PublishedGalleryExhibit);
      })
  );

  return exhibits.sort((left, right) => right.artifact.createdAt.localeCompare(left.artifact.createdAt));
}

function toExhibit(exhibit: PublishedGalleryExhibit): Exhibit {
  return {
    id: exhibit.id,
    title: exhibit.title,
    category: exhibit.category,
    observation: exhibit.observation,
    providerNotes: exhibit.providerNotes,
    artifact: exhibit.artifact,
    analysis: exhibit.analysis ?? null,
    analysisFailure: exhibit.analysisFailure ?? null
  };
}

async function ensureGalleryDir(): Promise<void> {
  await mkdir(GALLERY_DIR, { recursive: true });
}

function exhibitPath(id: string): string {
  return join(GALLERY_DIR, `${id}.json`);
}

function isSafeGalleryId(id: string): boolean {
  return /^gallery_\d+_[a-z0-9-]+$/.test(id);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}
