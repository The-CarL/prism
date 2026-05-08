"use client";

import type { ComparisonArtifact, ModelOutput } from "@prism/diff-engine";
import type { ProviderPromptFailure } from "@prism/providers";
import { Clock3, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ComparisonRunView } from "../../components/comparison-run-view";
import type { AIComparisonAnalysis } from "../../lib/ai-analysis";

interface WorkbenchRunResponse {
  artifact?: ComparisonArtifact | null;
  analysis?: AIComparisonAnalysis | null;
  analysisFailure?: string | null;
  failures?: ProviderPromptFailure[];
  outputs?: ModelOutput[];
  quota?: WorkbenchQuota;
  runId?: string | null;
  error?: string;
}

interface WorkbenchQuota {
  bypassed: boolean;
  limit: number | null;
  remaining: number | null;
  resetAt: string | null;
  used: number;
}

interface WorkbenchQuotaResponse {
  quota?: WorkbenchQuota;
  error?: string;
}

interface StoredWorkbenchRun {
  id: string;
  prompt: string;
  createdAt: string;
  artifact: ComparisonArtifact;
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
  failures: ProviderPromptFailure[];
}

const starterPrompt = "Give two practical tips for remembering a new person's name.";
const RUN_HISTORY_KEY = "prism.workbench.runs";

export function WorkbenchClient() {
  const [prompt, setPrompt] = useState(starterPrompt);
  const [result, setResult] = useState<WorkbenchRunResponse | null>(null);
  const [history, setHistory] = useState<StoredWorkbenchRun[]>([]);
  const [quota, setQuota] = useState<WorkbenchQuota | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(readHistory());
    void loadQuota();
  }, []);

  async function loadQuota() {
    try {
      const response = await fetch("/api/workbench/quota");
      const payload = (await response.json()) as WorkbenchQuotaResponse;

      if (response.ok && payload.quota !== undefined) {
        setQuota(payload.quota);
      }
    } catch {
      setQuota(null);
    }
  }

  async function runComparison() {
    setIsRunning(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/workbench/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      });
      const payload = (await response.json()) as WorkbenchRunResponse;

      if (!response.ok) {
        setError(payload.error ?? "Workbench run failed.");
        if (payload.quota !== undefined) {
          setQuota(payload.quota);
        }
        return;
      }

      setResult(payload);
      if (payload.quota !== undefined) {
        setQuota(payload.quota);
      }
      if (payload.artifact) {
        saveRun({
          id: payload.runId ?? `${Date.now()}`,
          prompt,
          createdAt: new Date().toISOString(),
          artifact: payload.artifact,
          analysis: payload.analysis ?? null,
          analysisFailure: payload.analysisFailure ?? null,
          failures: payload.failures ?? []
        });
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setIsRunning(false);
    }
  }

  function saveRun(run: StoredWorkbenchRun) {
    const next = [run, ...history].slice(0, 12);
    setHistory(next);
    localStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(next));
  }

  function restoreRun(run: StoredWorkbenchRun) {
    setPrompt(run.prompt);
    setResult({
      artifact: run.artifact,
      analysis: run.analysis,
      analysisFailure: run.analysisFailure,
      failures: run.failures,
      outputs: run.artifact.outputs,
      runId: run.id.startsWith("run_") ? run.id : null
    });
    setError(null);
  }

  return (
    <section className="workbench-band" aria-labelledby="workbench-form-heading">
      <div className="workbench-shell">
        <div className="prompt-composer">
          <div>
            <p className="panel-label">Prompt</p>
            <h2 id="workbench-form-heading">Live comparison</h2>
          </div>
          <textarea
            aria-label="Prompt"
            onChange={(event) => setPrompt(event.target.value)}
            rows={7}
            value={prompt}
          />
          <QuotaMeter quota={quota} />
          <button
            className="primary-action"
            disabled={isRunning || prompt.trim().length === 0 || quotaBlocked(quota)}
            onClick={runComparison}
            type="button"
          >
            <SendHorizontal aria-hidden="true" size={18} />
            <span>{isRunning ? "Running..." : "Run comparison"}</span>
          </button>
          {error ? <p className="form-error">{error}</p> : null}
        </div>

        <div className="workbench-results">
          {result === null ? (
            <EmptyState />
          ) : (
            result.outputs && result.outputs.length > 0 ? (
              typeof result.runId === "string" ? (
                <ComparisonRunView
                  analysis={result.analysis ?? null}
                  analysisFailure={result.analysisFailure ?? null}
                  artifact={result.artifact ?? null}
                  failures={result.failures ?? []}
                  outputs={result.outputs}
                  runId={result.runId}
                  showDebugArtifact={false}
                />
              ) : (
                <ComparisonRunView
                  analysis={result.analysis ?? null}
                  analysisFailure={result.analysisFailure ?? null}
                  artifact={result.artifact ?? null}
                  failures={result.failures ?? []}
                  outputs={result.outputs}
                  showDebugArtifact={false}
                />
              )
            ) : (
              <NoArtifactPanel />
            )
          )}
          <RunHistory history={history} onRestore={restoreRun} />
        </div>
      </div>
    </section>
  );
}

function QuotaMeter({ quota }: { quota: WorkbenchQuota | null }) {
  if (quota === null) {
    return <p className="quota-meter">Checking local run limit...</p>;
  }

  if (quota.bypassed) {
    return <p className="quota-meter">Admin bypass active for local testing.</p>;
  }

  return (
    <p className={quotaBlocked(quota) ? "quota-meter blocked" : "quota-meter"}>
      {quota.remaining} of {quota.limit} local runs remaining today.
      {quota.resetAt ? <span> Resets {new Date(quota.resetAt).toLocaleString()}.</span> : null}
    </p>
  );
}

function quotaBlocked(quota: WorkbenchQuota | null): boolean {
  return quota?.remaining === 0 && !quota.bypassed;
}

function EmptyState() {
  return (
    <div className="empty-panel">
      <p className="panel-label">Ready</p>
      <h2>One run becomes a behavior readout.</h2>
      <p>Add keys in `.env.local`, restart the dev server, and run a prompt to generate a live artifact.</p>
    </div>
  );
}

function NoArtifactPanel() {
  return (
    <div className="empty-panel">
      <p className="panel-label">Waiting on outputs</p>
      <h2>At least two provider responses are needed to diff.</h2>
      <p>Once two or more providers return text, Prism will generate an insight artifact here.</p>
    </div>
  );
}

function RunHistory({
  history,
  onRestore
}: {
  history: StoredWorkbenchRun[];
  onRestore: (run: StoredWorkbenchRun) => void;
}) {
  return (
    <section className="history-panel" aria-labelledby="run-history-heading">
      <div className="history-heading">
        <Clock3 aria-hidden="true" size={18} />
        <div>
          <p className="panel-label">Local history</p>
          <h2 id="run-history-heading">Recent runs</h2>
        </div>
      </div>

      {history.length === 0 ? (
        <p className="empty-copy">Live runs you generate here will stay in this browser for quick comparison.</p>
      ) : (
        <div className="history-list">
          {history.map((run) => (
            <div className="history-item-shell" key={run.id}>
              <button className="history-item" onClick={() => onRestore(run)} type="button">
                <span>{new Date(run.createdAt).toLocaleString()}</span>
                <strong>{run.prompt}</strong>
                <small>
                  {run.artifact.summary.outputCount} models, {run.artifact.summary.alignmentCount} alignments
                </small>
              </button>
              {run.id.startsWith("run_") ? (
                <Link className="history-open-link" href={`/runs/${run.id}`}>
                  Open saved artifact
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function readHistory(): StoredWorkbenchRun[] {
  try {
    const raw = localStorage.getItem(RUN_HISTORY_KEY);
    return raw === null
      ? []
      : (JSON.parse(raw) as StoredWorkbenchRun[]).map((run) => ({
          ...run,
          analysis: run.analysis ?? null,
          analysisFailure: run.analysisFailure ?? null
        }));
  } catch {
    return [];
  }
}
