import type { ModelRegistryDraft } from "@prism/model-registry";
import type { GalleryExhibitDraft } from "@prism/prompt-library";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ADMIN_DIR = join(process.cwd(), ".prism-data", "admin");
const MODEL_DRAFTS_DIR = join(ADMIN_DIR, "model-drafts");
const EXHIBIT_DRAFTS_DIR = join(ADMIN_DIR, "exhibit-drafts");

export async function listModelDrafts(): Promise<ModelRegistryDraft[]> {
  return listJsonFiles<ModelRegistryDraft>(MODEL_DRAFTS_DIR);
}

export async function saveModelDraft(draft: ModelRegistryDraft): Promise<ModelRegistryDraft> {
  await writeJsonFile(MODEL_DRAFTS_DIR, draft.id, draft);
  return draft;
}

export async function listExhibitDrafts(): Promise<GalleryExhibitDraft[]> {
  return listJsonFiles<GalleryExhibitDraft>(EXHIBIT_DRAFTS_DIR);
}

export async function saveExhibitDraft(draft: GalleryExhibitDraft): Promise<GalleryExhibitDraft> {
  await writeJsonFile(EXHIBIT_DRAFTS_DIR, draft.id, draft);
  return draft;
}

async function listJsonFiles<T extends { createdAt: string }>(dir: string): Promise<T[]> {
  await mkdir(dir, { recursive: true });

  const files = await readdir(dir);
  const records = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        const raw = await readFile(join(dir, file), "utf8");
        return JSON.parse(raw) as T;
      })
  );

  return records.sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

async function writeJsonFile<T>(dir: string, id: string, value: T): Promise<void> {
  if (!isSafeDraftId(id)) {
    throw new Error("Unsafe draft id.");
  }

  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${id}.json`), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function isSafeDraftId(id: string): boolean {
  return /^[a-z0-9-]+$/.test(id);
}
