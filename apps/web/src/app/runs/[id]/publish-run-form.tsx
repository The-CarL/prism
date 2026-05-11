"use client";

import { promptCategories, type PromptCategory } from "@prism/prompt-library";
import { CheckCircle2, ExternalLink, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface PublishRunFormProps {
  runId: string;
  defaultObservation: string;
  defaultTitle: string;
}

interface PublishRunResponse {
  exhibitId?: string;
  error?: string;
}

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

export function PublishRunForm({
  runId,
  defaultObservation,
  defaultTitle,
}: PublishRunFormProps) {
  const [title, setTitle] = useState(defaultTitle);
  const [category, setCategory] = useState<PromptCategory>(
    "interpersonal-advice",
  );
  const [observation, setObservation] = useState(defaultObservation);
  const [tags, setTags] = useState("workbench, local");
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exhibitId, setExhibitId] = useState<string | null>(null);

  const canPublish =
    title.trim().length > 0 && observation.trim().length > 0 && !isPublishing;

  async function publishRun() {
    setIsPublishing(true);
    setError(null);
    setExhibitId(null);

    try {
      const response = await fetch("/api/admin/gallery/publish-run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          runId,
          title,
          category,
          observation,
          tags,
        }),
      });
      const payload = (await response.json()) as PublishRunResponse;

      if (!response.ok) {
        setError(payload.error ?? "Could not publish this run.");
        return;
      }

      if (payload.exhibitId === undefined) {
        setError("Publish completed without an exhibit id.");
        return;
      }

      setExhibitId(payload.exhibitId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <aside className="curation-panel" aria-labelledby="publish-run-heading">
      <div className="form-heading">
        <UploadCloud aria-hidden="true" size={20} />
        <div>
          <p className="panel-label">Gallery curation</p>
          <h2 id="publish-run-heading">Publish local exhibit</h2>
        </div>
      </div>

      <label>
        Title
        <input
          onChange={(event) => setTitle(event.target.value)}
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
          {promptCategories.map((promptCategory) => (
            <option key={promptCategory} value={promptCategory}>
              {categoryLabels[promptCategory]}
            </option>
          ))}
        </select>
      </label>

      <label>
        Curator observation
        <textarea
          onChange={(event) => setObservation(event.target.value)}
          rows={5}
          value={observation}
        />
      </label>

      <label>
        Tags
        <input onChange={(event) => setTags(event.target.value)} value={tags} />
      </label>

      <button
        className="primary-action"
        disabled={!canPublish}
        onClick={publishRun}
        type="button"
      >
        <UploadCloud aria-hidden="true" size={18} />
        <span>{isPublishing ? "Publishing..." : "Publish to gallery"}</span>
      </button>

      {error ? <p className="form-error">{error}</p> : null}

      {exhibitId ? (
        <div className="publish-success">
          <CheckCircle2 aria-hidden="true" size={18} />
          <div>
            <strong>Gallery exhibit saved.</strong>
            <Link href={`/exhibits/${exhibitId}`}>
              <span>Open exhibit</span>
              <ExternalLink aria-hidden="true" size={14} />
            </Link>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
