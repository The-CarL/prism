import type { ComparisonArtifact, DifferenceKind } from "@prism/diff-engine";
import type { ProviderPromptFailure } from "@prism/providers";
import Link from "next/link";

import { formatDifference, providerLabel } from "../lib/exhibits";

export function FailurePanel({ failures }: { failures: ProviderPromptFailure[] }) {
  if (failures.length === 0) return null;

  return (
    <div className="failure-panel">
      <p className="panel-label">Provider status</p>
      <div className="failure-list">
        {failures.map((failure) => (
          <div key={failure.provider}>
            <strong>{providerLabel(failure.provider)}</strong>
            <span>{failure.error}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArtifactReadout({ artifact, runId }: { artifact: ComparisonArtifact; runId?: string }) {
  const differences = Object.entries(artifact.summary.differences)
    .filter((entry): entry is [DifferenceKind, number] => entry[1] > 0)
    .sort((left, right) => right[1] - left[1]);

  return (
    <div className="artifact-panel">
      <div className="result-summary">
        <div>
          <p className="panel-label">Comparison artifact</p>
          {runId ? (
            <Link className="run-link" href={`/runs/${runId}`}>
              {runId}
            </Link>
          ) : null}
        </div>
        <div className="difference-strip" aria-label="Difference summary">
          {differences.map(([kind, count]) => (
            <span key={kind}>
              {formatDifference(kind)} {count}
            </span>
          ))}
        </div>
      </div>

      <div className="insight-list compact">
        {artifact.insights.map((insight) => (
          <article className="insight-card" key={insight.id}>
            <div className="alignment-meta">
              <span>{formatDifference(insight.difference)}</span>
              <span>{Math.round(insight.confidence * 100)}%</span>
            </div>
            <h3>{insight.title}</h3>
            <p className="alignment-note">{insight.summary}</p>
            <div className="evidence-grid">
              {insight.evidence.map((evidence) => (
                <div className="evidence-cell" key={evidence.outputId}>
                  <div className="output-heading">
                    <span>{providerLabel(evidence.provider)}</span>
                    <span>{evidence.status}</span>
                  </div>
                  {evidence.quote === null ? (
                    <p className="missing-evidence">No matching evidence in this response.</p>
                  ) : (
                    <p>{evidence.highlight ?? evidence.quote}</p>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
