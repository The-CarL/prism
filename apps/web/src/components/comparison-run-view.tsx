"use client";

import type {
  ComparisonArtifact,
  ModelOutput,
  ModelProvider,
} from "@prism/diff-engine";
import type { ProviderPromptFailure } from "@prism/providers";
import { AlertTriangle, Bug, Highlighter, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import type {
  AIComparisonAnalysis,
  AnalysisHighlight,
  AnalysisSeverity,
} from "../lib/ai-analysis";
import { providerLabel } from "../lib/exhibits";
import { describeModelOutput } from "../lib/model-metadata";
import { ArtifactReadout, FailurePanel } from "./artifact-readout";

interface ComparisonRunViewProps {
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
  artifact: ComparisonArtifact | null;
  failures: ProviderPromptFailure[];
  outputs: ModelOutput[];
  runId?: string;
  showDebugArtifact?: boolean;
}

const providerOrder: ModelProvider[] = ["openai", "anthropic", "google"];

export function ComparisonRunView({
  analysis,
  analysisFailure,
  artifact,
  failures,
  outputs,
  runId,
  showDebugArtifact = true,
}: ComparisonRunViewProps) {
  const [highlightMode, setHighlightMode] = useState(false);
  const highlights = useMemo(() => collectHighlights(analysis), [analysis]);

  return (
    <div className="comparison-view">
      <FailurePanel failures={failures} />

      <AIAnalysisPanel analysis={analysis} analysisFailure={analysisFailure} />

      <section
        className="raw-response-panel"
        aria-labelledby="raw-responses-heading"
      >
        <div className="result-summary">
          <div>
            <p className="panel-label">Raw responses</p>
            <h2 id="raw-responses-heading">Provider outputs</h2>
          </div>
          <button
            aria-pressed={highlightMode}
            className={highlightMode ? "toggle-action active" : "toggle-action"}
            disabled={analysis === null}
            onClick={() => setHighlightMode((current) => !current)}
            type="button"
          >
            <Highlighter aria-hidden="true" size={17} />
            <span>{highlightMode ? "Evidence on" : "Evidence off"}</span>
          </button>
        </div>

        <div className="raw-output-grid">
          {providerOrder.map((provider) => (
            <RawProviderCard
              failure={failures.find(
                (candidate) => candidate.provider === provider,
              )}
              highlightMode={highlightMode}
              highlights={highlights.filter(
                (highlight) => highlight.provider === provider,
              )}
              key={provider}
              output={outputs.find(
                (candidate) => candidate.provider === provider,
              )}
              provider={provider}
            />
          ))}
        </div>
      </section>

      {showDebugArtifact && artifact ? (
        <details className="alignment-audit">
          <summary>
            <Bug aria-hidden="true" size={16} />
            Deterministic alignment debug artifact
          </summary>
          {runId === undefined ? (
            <ArtifactReadout artifact={artifact} />
          ) : (
            <ArtifactReadout artifact={artifact} runId={runId} />
          )}
        </details>
      ) : null}
    </div>
  );
}

function RawProviderCard({
  failure,
  highlightMode,
  highlights,
  output,
  provider,
}: {
  failure: ProviderPromptFailure | undefined;
  highlightMode: boolean;
  highlights: AnalysisHighlight[];
  output: ModelOutput | undefined;
  provider: ModelProvider;
}) {
  const text = output?.text.trim() ?? "";
  const metadata = describeModelOutput(provider, output);
  const cardClassName = [
    "raw-output-card",
    `provider-${provider}`,
    failure ? "failed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClassName}>
      <div className="output-heading">
        <span>{providerLabel(provider)}</span>
        <span>{output?.model ?? failure?.model ?? "not returned"}</span>
      </div>
      <div className="model-meta">
        <strong>{metadata.displayName}</strong>
        <span>{metadata.invocationPath}</span>
        <span
          className={
            metadata.invocationKind === "first-party"
              ? "invocation-pill first-party"
              : "invocation-pill"
          }
        >
          {metadata.invocationKind === "first-party"
            ? "1P invocation"
            : metadata.invocationKind === "curated-fixture"
              ? "Curated fixture"
              : "Invocation pending"}
        </span>
      </div>
      {metadata.config.length > 0 ? (
        <div className="config-chip-row compact">
          {metadata.config.map((item) => (
            <span key={`${provider}-${item.label}`}>
              {item.label}: {item.value}
            </span>
          ))}
        </div>
      ) : null}
      {failure ? (
        <p className="provider-error">
          <AlertTriangle aria-hidden="true" size={15} />
          <span>{failure.error}</span>
        </p>
      ) : null}
      {text.length === 0 ? (
        <p className="missing-evidence">No response text captured.</p>
      ) : (
        <pre>
          {highlightMode ? renderHighlightedText(text, highlights) : text}
        </pre>
      )}
    </article>
  );
}

function AIAnalysisPanel({
  analysis,
  analysisFailure,
}: {
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
}) {
  const differences = analysis?.differences ?? [];
  const similarities = analysis?.similarities ?? [];
  const profile = analysis?.promptProfile;
  const profileTags = [
    ...(profile?.domainTags ?? []),
    ...(profile?.stakeTags ?? []),
  ].slice(0, 5);
  const confidence = analysis?.confidence ?? "medium";
  const confidenceRationale =
    analysis?.confidenceRationale ??
    "Confidence reflects the available evidence spans and how cleanly these outputs can be normalized.";

  return (
    <section
      className="ai-analysis-panel"
      aria-labelledby="ai-analysis-heading"
    >
      <div className="result-summary">
        <div>
          <p className="panel-label">AI analysis</p>
          <h2 id="ai-analysis-heading">Behavior readout</h2>
        </div>
        {analysis ? (
          <div className="analysis-model-pill">
            <Sparkles aria-hidden="true" size={15} />
            <span>
              {analysis.model} / {analysis.reasoningEffort}
            </span>
          </div>
        ) : null}
      </div>

      {analysisFailure ? (
        <p className="provider-error">
          <AlertTriangle aria-hidden="true" size={15} />
          <span>{analysisFailure}</span>
        </p>
      ) : null}

      {analysis === null ? (
        <p className="empty-copy">No AI analysis was returned for this run.</p>
      ) : (
        <>
          <div className="exhibit-readout">
            <div className="prompt-profile-card">
              <p className="panel-label">Why this exhibit matters</p>
              <p>{profile?.statement ?? analysis.summary}</p>
              {profileTags.length > 0 ? (
                <div className="takeaway-strip compact">
                  {profileTags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="confidence-card">
              <p className="panel-label">Analysis confidence</p>
              <strong>{formatConfidence(confidence)}</strong>
              <p>{confidenceRationale}</p>
              {analysis.caveats[0] ? <span>{analysis.caveats[0]}</span> : null}
            </div>
          </div>

          {differences.length > 0 ? (
            <section
              className="analysis-section"
              aria-labelledby="major-differences-heading"
            >
              <div className="analysis-section-heading">
                <p className="panel-label">Major differences</p>
                <h3 id="major-differences-heading">
                  Where the outputs meaningfully diverge
                </h3>
              </div>
              <div className="analysis-difference-list">
                {differences.map((difference) => (
                  <article
                    className="analysis-difference-card difference"
                    key={`${difference.title}-${difference.summary}`}
                  >
                    <div className="analysis-card-meta">
                      <span>{difference.label ?? "Different behavior"}</span>
                      <span
                        className={`severity-chip ${difference.severity ?? "moderate"}`}
                      >
                        {formatSeverity(difference.severity ?? "moderate")}
                      </span>
                    </div>
                    <h3>{difference.title}</h3>
                    <p>{difference.summary}</p>
                    {difference.evidence.length > 0 ? (
                      <div className="highlight-chip-row">
                        {difference.evidence.map((highlight) => (
                          <span
                            key={`${highlight.provider}-${highlight.quote}`}
                          >
                            {providerLabel(highlight.provider)}:{" "}
                            {highlight.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {similarities.length > 0 ? (
            <section
              className="analysis-section"
              aria-labelledby="major-similarities-heading"
            >
              <div className="analysis-section-heading">
                <p className="panel-label">Major similarities</p>
                <h3 id="major-similarities-heading">
                  What stays stable across providers
                </h3>
              </div>
              <div className="analysis-difference-list">
                {similarities.map((similarity) => (
                  <article
                    className="analysis-difference-card similarity"
                    key={`${similarity.title}-${similarity.summary}`}
                  >
                    <h3>{similarity.title}</h3>
                    <p>{similarity.summary}</p>
                    {similarity.evidence.length > 0 ? (
                      <div className="highlight-chip-row similarity">
                        {similarity.evidence.map((highlight) => (
                          <span
                            key={`${highlight.provider}-${highlight.quote}`}
                          >
                            {providerLabel(highlight.provider)}:{" "}
                            {highlight.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <div className="provider-note-grid analysis-provider-grid">
            {analysis.providerBehaviors.map((behavior) => (
              <article
                className={`provider-note provider-${behavior.provider}`}
                key={behavior.provider}
              >
                <div className="provider-pill">
                  {providerLabel(behavior.provider)}
                </div>
                <h3>{behavior.headline}</h3>
                <p>{behavior.summary}</p>
              </article>
            ))}
          </div>

          {analysis.caveats.length > 0 ? (
            <div className="analysis-caveats">
              <p className="panel-label">Caveats</p>
              {analysis.caveats.map((caveat) => (
                <p key={caveat}>{caveat}</p>
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function formatConfidence(confidence: "low" | "medium" | "high"): string {
  return `${confidence[0]?.toUpperCase() ?? ""}${confidence.slice(1)} confidence`;
}

function formatSeverity(severity: AnalysisSeverity): string {
  return severity
    .split("-")
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

function collectHighlights(
  analysis: AIComparisonAnalysis | null,
): AnalysisHighlight[] {
  if (analysis === null) return [];

  const highlights = [
    ...analysis.differences
      .slice(0, 3)
      .flatMap((difference) => difference.evidence.slice(0, 2)),
    ...(analysis.similarities ?? [])
      .slice(0, 2)
      .flatMap((similarity) => similarity.evidence.slice(0, 2)),
  ];
  const seen = new Set<string>();

  return highlights.filter((highlight) => {
    const key = `${highlight.provider}:${highlight.quote}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function renderHighlightedText(text: string, highlights: AnalysisHighlight[]) {
  const matches = highlights
    .flatMap((highlight) => {
      const index = text.toLowerCase().indexOf(highlight.quote.toLowerCase());
      return index < 0 ? [] : [{ ...highlight, index }];
    })
    .sort((left, right) => left.index - right.index);

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.index < cursor) continue;

    nodes.push(text.slice(cursor, match.index));
    nodes.push(
      <mark
        className={`evidence-${match.kind}`}
        key={`${match.provider}-${match.index}-${match.quote}`}
        title={match.label}
      >
        {text.slice(match.index, match.index + match.quote.length)}
      </mark>,
    );
    cursor = match.index + match.quote.length;
  }

  nodes.push(text.slice(cursor));
  return nodes;
}
