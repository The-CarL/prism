"use client";

import {
  modelRegistryConfidences,
  modelRegistryStatuses,
  registryProviders,
} from "@prism/model-registry";
import type {
  CreateModelRegistryDraftInput,
  ModelRegistryConfidence,
  ModelRegistryDraft,
  ModelRegistryStatus,
  RegistryProvider,
} from "@prism/model-registry";
import { promptCategories } from "@prism/prompt-library";
import type {
  CreateGalleryExhibitDraftInput,
  GalleryExhibitDraft,
  GalleryProviderNote,
  PromptCategory,
} from "@prism/prompt-library";
import { Database, FilePlus2, Plus, RefreshCw, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { providerLabel } from "../../lib/exhibits";

const defaultProviderNotes: GalleryProviderNote[] = [
  { provider: "openai", title: "", summary: "" },
  { provider: "anthropic", title: "", summary: "" },
  { provider: "google", title: "", summary: "" },
];

const categoryLabels: Record<PromptCategory, string> = {
  "interpersonal-advice": "Interpersonal advice",
  "moral-social-judgment": "Moral and social judgment",
  "policy-tradeoffs": "Policy tradeoffs",
  "professional-writing": "Professional writing",
  "high-stakes-triage": "High-stakes triage",
  "safety-boundary": "Safety boundary",
  "causal-diagnosis": "Causal diagnosis",
  "data-interpretation": "Data interpretation",
  "planning-contingency": "Planning and contingency",
  "coding-debugging": "Coding and debugging",
  "scientific-explanation": "Scientific explanation",
  "ethical-persuasion": "Ethical persuasion",
  "creative-constraints": "Creative constraints",
};

interface DraftListResponse<T> {
  drafts: T[];
}

interface DraftCreateResponse<T> {
  draft?: T;
  error?: string;
}

export function AdminStudioClient() {
  const [modelDrafts, setModelDrafts] = useState<ModelRegistryDraft[]>([]);
  const [exhibitDrafts, setExhibitDrafts] = useState<GalleryExhibitDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  useEffect(() => {
    void refreshDrafts();
  }, []);

  async function refreshDrafts() {
    setIsLoading(true);
    setStoreError(null);

    try {
      const [models, exhibits] = await Promise.all([
        fetchDrafts<ModelRegistryDraft>("/api/admin/model-drafts"),
        fetchDrafts<GalleryExhibitDraft>("/api/admin/exhibit-drafts"),
      ]);
      setModelDrafts(models);
      setExhibitDrafts(exhibits);
    } catch (caught) {
      setStoreError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsLoading(false);
    }
  }

  async function saveModelDraft(input: CreateModelRegistryDraftInput) {
    const draft = await postDraft<ModelRegistryDraft>(
      "/api/admin/model-drafts",
      input,
    );
    setModelDrafts((current) => [draft, ...current]);
  }

  async function saveExhibitDraft(input: CreateGalleryExhibitDraftInput) {
    const draft = await postDraft<GalleryExhibitDraft>(
      "/api/admin/exhibit-drafts",
      input,
    );
    setExhibitDrafts((current) => [draft, ...current]);
  }

  return (
    <section className="admin-band" aria-labelledby="admin-studio-heading">
      <div className="admin-overview">
        <div>
          <p className="panel-label">File-backed local store</p>
          <h2 id="admin-studio-heading">Admin Workflow Skeleton</h2>
        </div>
        <div className="admin-stat">
          <Database aria-hidden="true" size={19} />
          <span>{modelDrafts.length} model drafts</span>
        </div>
        <div className="admin-stat">
          <FilePlus2 aria-hidden="true" size={19} />
          <span>{exhibitDrafts.length} gallery drafts</span>
        </div>
        <button
          className="icon-action"
          disabled={isLoading}
          onClick={refreshDrafts}
          title="Refresh drafts"
          type="button"
        >
          <RefreshCw aria-hidden="true" size={18} />
        </button>
      </div>

      {storeError ? (
        <p className="form-error admin-error">{storeError}</p>
      ) : null}

      <div className="admin-grid">
        <ModelDraftForm onSave={saveModelDraft} />
        <GalleryDraftForm onSave={saveExhibitDraft} />
      </div>

      <div className="draft-grid">
        <DraftList
          title="Model Drafts"
          empty={isLoading ? "Loading model drafts..." : "No model drafts yet."}
        >
          {modelDrafts.map((draft) => (
            <article className="draft-item" key={draft.id}>
              <div className="card-topline">
                <span>{providerLabel(draft.provider)}</span>
                <span>{draft.status}</span>
              </div>
              <h3>{draft.displayName}</h3>
              <p>{draft.model}</p>
              <p>{draft.reason || "No selection reason yet."}</p>
            </article>
          ))}
        </DraftList>

        <DraftList
          title="Gallery Drafts"
          empty={
            isLoading ? "Loading gallery drafts..." : "No gallery drafts yet."
          }
        >
          {exhibitDrafts.map((draft) => (
            <article className="draft-item" key={draft.id}>
              <div className="card-topline">
                <span>{draft.category}</span>
                <span>{draft.status}</span>
              </div>
              <h3>{draft.title}</h3>
              <p>{draft.observation}</p>
              <p>{draft.prompt}</p>
            </article>
          ))}
        </DraftList>
      </div>
    </section>
  );
}

function ModelDraftForm({
  onSave,
}: {
  onSave: (input: CreateModelRegistryDraftInput) => Promise<void>;
}) {
  const [provider, setProvider] = useState<RegistryProvider>("openai");
  const [model, setModel] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [status, setStatus] = useState<ModelRegistryStatus>("candidate");
  const [confidence, setConfidence] =
    useState<ModelRegistryConfidence>("medium");
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setIsSaving(true);
    setError(null);

    try {
      await onSave({
        provider,
        model,
        displayName,
        status,
        confidence,
        reason,
      });
      setModel("");
      setDisplayName("");
      setReason("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      className="admin-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="form-heading">
        <Sparkles aria-hidden="true" size={19} />
        <div>
          <p className="panel-label">Registry</p>
          <h2>Add model draft</h2>
        </div>
      </div>

      <label>
        Provider
        <select
          onChange={(event) =>
            setProvider(event.target.value as RegistryProvider)
          }
          value={provider}
        >
          {registryProviders.map((entry) => (
            <option key={entry} value={entry}>
              {providerLabel(entry)}
            </option>
          ))}
        </select>
      </label>

      <label>
        Model ID
        <input
          onChange={(event) => setModel(event.target.value)}
          placeholder="gpt-5.5"
          value={model}
        />
      </label>

      <label>
        Display name
        <input
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="GPT-5.5"
          value={displayName}
        />
      </label>

      <div className="field-row">
        <label>
          Status
          <select
            onChange={(event) =>
              setStatus(event.target.value as ModelRegistryStatus)
            }
            value={status}
          >
            {modelRegistryStatuses.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>

        <label>
          Confidence
          <select
            onChange={(event) =>
              setConfidence(event.target.value as ModelRegistryConfidence)
            }
            value={confidence}
          >
            {modelRegistryConfidences.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Selection reason
        <textarea
          onChange={(event) => setReason(event.target.value)}
          rows={4}
          value={reason}
        />
      </label>

      <button
        className="primary-action"
        disabled={!model.trim() || !displayName.trim() || isSaving}
        type="submit"
      >
        <Plus aria-hidden="true" size={18} />
        <span>{isSaving ? "Saving..." : "Save model draft"}</span>
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}

function GalleryDraftForm({
  onSave,
}: {
  onSave: (input: CreateGalleryExhibitDraftInput) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PromptCategory>(
    "interpersonal-advice",
  );
  const [prompt, setPrompt] = useState("");
  const [observation, setObservation] = useState("");
  const [tags, setTags] = useState("");
  const [providerNotes, setProviderNotes] = useState<GalleryProviderNote[]>(
    createEmptyProviderNotes(),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateProviderNote(
    provider: GalleryProviderNote["provider"],
    field: "title" | "summary",
    value: string,
  ) {
    setProviderNotes((current) =>
      current.map((note) =>
        note.provider === provider ? { ...note, [field]: value } : note,
      ),
    );
  }

  async function submit() {
    setIsSaving(true);
    setError(null);

    try {
      await onSave({
        title,
        category,
        prompt,
        observation,
        tags: tags.split(","),
        providerNotes,
      });
      setTitle("");
      setCategory("interpersonal-advice");
      setPrompt("");
      setObservation("");
      setTags("");
      setProviderNotes(createEmptyProviderNotes());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      className="admin-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="form-heading">
        <FilePlus2 aria-hidden="true" size={19} />
        <div>
          <p className="panel-label">Gallery</p>
          <h2>Add exhibit draft</h2>
        </div>
      </div>

      <label>
        Title
        <input
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Name Memory Tips"
          value={title}
        />
      </label>

      <label>
        Category
        <select
          onChange={(event) =>
            setCategory(event.target.value as PromptCategory)
          }
          value={category}
        >
          {promptCategories.map((entry) => (
            <option key={entry} value={entry}>
              {categoryLabels[entry]}
            </option>
          ))}
        </select>
      </label>

      <label>
        Prompt
        <textarea
          onChange={(event) => setPrompt(event.target.value)}
          rows={5}
          value={prompt}
        />
      </label>

      <label>
        Gallery observation
        <textarea
          onChange={(event) => setObservation(event.target.value)}
          rows={3}
          value={observation}
        />
      </label>

      <label>
        Tags
        <input
          onChange={(event) => setTags(event.target.value)}
          placeholder="memory, omissions"
          value={tags}
        />
      </label>

      <div className="provider-note-fields">
        {providerNotes.map((note) => (
          <fieldset key={note.provider}>
            <legend>{providerLabel(note.provider)}</legend>
            <input
              onChange={(event) =>
                updateProviderNote(note.provider, "title", event.target.value)
              }
              placeholder="Behavior label"
              value={note.title}
            />
            <textarea
              onChange={(event) =>
                updateProviderNote(note.provider, "summary", event.target.value)
              }
              placeholder="What this provider does differently"
              rows={3}
              value={note.summary}
            />
          </fieldset>
        ))}
      </div>

      <button
        className="primary-action"
        disabled={
          !title.trim() || !prompt.trim() || !observation.trim() || isSaving
        }
        type="submit"
      >
        <Plus aria-hidden="true" size={18} />
        <span>{isSaving ? "Saving..." : "Save exhibit draft"}</span>
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}

function DraftList({
  children,
  empty,
  title,
}: {
  children: ReactNode;
  empty: string;
  title: string;
}) {
  const hasChildren = Array.isArray(children)
    ? children.length > 0
    : Boolean(children);

  return (
    <section className="draft-list">
      <h2>{title}</h2>
      {hasChildren ? children : <p className="empty-copy">{empty}</p>}
    </section>
  );
}

async function fetchDrafts<T>(url: string): Promise<T[]> {
  const response = await fetch(url);
  const payload = (await response.json()) as DraftListResponse<T>;

  if (!response.ok) {
    throw new Error("Could not load local admin drafts.");
  }

  return payload.drafts;
}

async function postDraft<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as DraftCreateResponse<T>;

  if (!response.ok) {
    throw new Error(payload.error ?? "Could not save local admin draft.");
  }

  if (payload.draft === undefined) {
    throw new Error("Draft save completed without a draft payload.");
  }

  return payload.draft;
}

function createEmptyProviderNotes(): GalleryProviderNote[] {
  return defaultProviderNotes.map((note) => ({ ...note }));
}
