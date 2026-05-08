export type RegistryProvider = "openai" | "anthropic" | "google";
export type ModelRegistrySource = "manual" | "api" | "heuristic" | "override";
export type ModelRegistryConfidence = "high" | "medium" | "low";
export type ModelRegistryStatus = "candidate" | "flagship" | "retired";

export const registryProviders = ["openai", "anthropic", "google"] as const satisfies readonly RegistryProvider[];
export const modelRegistryStatuses = ["candidate", "flagship", "retired"] as const satisfies readonly ModelRegistryStatus[];
export const modelRegistryConfidences = ["high", "medium", "low"] as const satisfies readonly ModelRegistryConfidence[];

export const mvpFlagshipModels = [
  {
    id: "openai-gpt-5-5",
    provider: "openai",
    model: "gpt-5.5",
    displayName: "GPT-5.5",
    status: "flagship",
    source: "manual",
    confidence: "high",
    reason: "Official OpenAI docs list gpt-5.5 as the flagship model for complex reasoning and coding.",
    lastCheckedAt: "2026-05-07T00:00:00.000Z"
  },
  {
    id: "anthropic-claude-opus-4-7",
    provider: "anthropic",
    model: "claude-opus-4-7",
    displayName: "Claude Opus 4.7",
    status: "flagship",
    source: "manual",
    confidence: "high",
    reason: "Official Anthropic docs list Claude Opus 4.7 as the most capable generally available Claude model.",
    lastCheckedAt: "2026-05-07T00:00:00.000Z"
  },
  {
    id: "google-gemini-3-1-pro-preview",
    provider: "google",
    model: "gemini-3.1-pro-preview",
    displayName: "Gemini 3.1 Pro Preview",
    status: "flagship",
    source: "manual",
    confidence: "medium",
    reason: "Official Google Gemini API docs list Gemini 3.1 Pro Preview as the current Pro model; it is preview, not GA.",
    lastCheckedAt: "2026-05-07T00:00:00.000Z"
  }
] as const satisfies readonly FlagshipModelRecord[];

export interface FlagshipModelRecord {
  id: string;
  provider: RegistryProvider;
  model: string;
  displayName: string;
  status: ModelRegistryStatus;
  source: ModelRegistrySource;
  confidence: ModelRegistryConfidence;
  reason: string;
  lastCheckedAt: string;
}

export interface ModelRegistryDraft extends FlagshipModelRecord {
  createdAt: string;
  updatedAt: string;
}

export interface CreateModelRegistryDraftInput {
  provider: RegistryProvider;
  model: string;
  displayName: string;
  status: ModelRegistryStatus;
  confidence: ModelRegistryConfidence;
  reason: string;
  now?: string;
}

export function createModelRegistryDraft(input: CreateModelRegistryDraftInput): ModelRegistryDraft {
  const now = input.now ?? new Date().toISOString();

  return {
    id: `${input.provider}-${slugify(input.model)}-${Date.parse(now)}`,
    provider: input.provider,
    model: input.model.trim(),
    displayName: input.displayName.trim(),
    status: input.status,
    source: "manual",
    confidence: input.confidence,
    reason: input.reason.trim(),
    lastCheckedAt: now,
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
