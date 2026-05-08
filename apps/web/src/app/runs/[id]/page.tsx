import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccessPanel } from "../../../components/access-panel";
import { ComparisonRunView } from "../../../components/comparison-run-view";
import { getWorkbenchRun } from "../../../lib/local-runs";
import { canRunWorkbench, getPrismSession, hasRole } from "../../../lib/session";
import { PublishRunForm } from "./publish-run-form";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RunPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function RunPage({ params }: RunPageProps) {
  const session = await getPrismSession();

  if (!canRunWorkbench(session)) {
    return (
      <main>
        <section className="detail-band">
          <Link className="back-link" href="/runs">
            <ArrowLeft aria-hidden="true" size={17} />
            <span>Saved runs</span>
          </Link>
          <p className="eyebrow">Beta Workbench run</p>
          <h1 className="workbench-title">Saved artifact access is gated.</h1>
          <p className="lede">Use a local User or Admin session before opening saved run artifacts.</p>
        </section>
        <AccessPanel
          body="Use the local auth switcher in the header to move into User or Admin mode. Later this will be enforced by Cognito tokens."
          title="User access required."
        />
      </main>
    );
  }

  const { id } = await params;
  const run = await getWorkbenchRun(id);

  if (run === null) {
    notFound();
  }

  return (
    <main>
      <section className="detail-band">
        <Link className="back-link" href="/runs">
          <ArrowLeft aria-hidden="true" size={17} />
          <span>Saved runs</span>
        </Link>
        <p className="eyebrow">Beta Workbench run</p>
        <h1 className="workbench-title">{new Date(run.createdAt).toLocaleString()}</h1>
        <div className="prompt-panel">
          <p className="panel-label">Prompt</p>
          <p>{run.prompt}</p>
        </div>
        {hasRole(session, "admin") ? (
          <PublishRunForm
            defaultObservation={defaultObservation(run.analysis?.summary ?? run.artifact.insights[0]?.summary)}
            defaultTitle={defaultTitle(run.prompt)}
            runId={run.id}
          />
        ) : (
          <AccessPanel
            body="Use the local Admin role to publish a saved run into the gallery."
            title="Admin publish access required."
          />
        )}
      </section>

      <section className="diff-band">
        <ComparisonRunView
          analysis={run.analysis}
          analysisFailure={run.analysisFailure}
          artifact={run.artifact}
          failures={run.failures}
          outputs={run.artifact.outputs}
          runId={run.id}
        />
      </section>
    </main>
  );
}

function defaultTitle(prompt: string): string {
  const collapsed = prompt.replace(/\s+/g, " ").trim();
  return collapsed.length > 72 ? `${collapsed.slice(0, 69)}...` : collapsed;
}

function defaultObservation(summary: string | undefined): string {
  return summary ?? "This run shows a visible behavior difference worth reviewing before public gallery publication.";
}
