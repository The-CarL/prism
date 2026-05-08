export type PromptCategory =
  | "creative-writing"
  | "humor"
  | "refusal"
  | "reasoning"
  | "code"
  | "stem"
  | "factuality"
  | "summarization"
  | "structured-output"
  | "style-transfer";

export type GalleryExhibitStatus = "draft" | "published" | "archived";

export const promptCategories = [
  "creative-writing",
  "humor",
  "refusal",
  "reasoning",
  "code",
  "stem",
  "factuality",
  "summarization",
  "structured-output",
  "style-transfer"
] as const satisfies readonly PromptCategory[];

export interface CuratedPrompt {
  id: string;
  title: string;
  category: PromptCategory;
  tags: string[];
  version: string;
  body: string;
  notes?: string;
}

export interface GalleryProviderNote {
  provider: "openai" | "anthropic" | "google";
  title: string;
  summary: string;
}

export interface GalleryExhibitDraft {
  id: string;
  title: string;
  category: PromptCategory;
  prompt: string;
  observation: string;
  tags: string[];
  status: GalleryExhibitStatus;
  providerNotes: GalleryProviderNote[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateGalleryExhibitDraftInput {
  title: string;
  category: PromptCategory;
  prompt: string;
  observation: string;
  tags: string[];
  providerNotes: GalleryProviderNote[];
  now?: string;
}

export function createGalleryExhibitDraft(input: CreateGalleryExhibitDraftInput): GalleryExhibitDraft {
  const now = input.now ?? new Date().toISOString();

  return {
    id: `${slugify(input.title)}-${Date.parse(now)}`,
    title: input.title.trim(),
    category: input.category,
    prompt: input.prompt.trim(),
    observation: input.observation.trim(),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
    status: "draft",
    providerNotes: input.providerNotes.map((note) => ({
      provider: note.provider,
      title: note.title.trim(),
      summary: note.summary.trim()
    })),
    createdAt: now,
    updatedAt: now
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
