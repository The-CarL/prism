import { Clock3 } from "lucide-react";
import Link from "next/link";

import { AccessPanel } from "../../components/access-panel";
import { listWorkbenchRuns } from "../../lib/local-runs";
import { canRunWorkbench, getPrismSession } from "../../lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function RunsPage() {
  const session = await getPrismSession();

  if (!canRunWorkbench(session)) {
    return (
      <main>
        <section className="detail-band">
          <p className="eyebrow">Beta run artifacts</p>
          <h1 className="workbench-title">Saved Workbench runs.</h1>
          <p className="lede">Saved run artifacts are part of the rough beta and gated behind a temporary session.</p>
        </section>
        <AccessPanel
          body="Use the local auth switcher in the header to move into User or Admin mode before browsing saved runs."
          title="User access required."
        />
      </main>
    );
  }

  const runs = await listWorkbenchRuns();

  return (
    <main>
      <section className="detail-band">
        <p className="eyebrow">Beta run artifacts</p>
        <h1 className="workbench-title">Saved Workbench runs.</h1>
        <p className="lede">Live comparisons are saved locally for beta testing, review, and rough gallery curation.</p>
      </section>

      <section className="catalog-band">
        {runs.length === 0 ? (
          <div className="empty-panel">
            <p className="panel-label">No runs yet</p>
            <h2>Run a Workbench prompt to create the first local artifact.</h2>
            <p>
              <Link className="card-link" href="/workbench">
                Open Workbench
              </Link>
            </p>
          </div>
        ) : (
          <div className="history-list page-history">
            {runs.map((run) => (
              <Link className="history-item" href={`/runs/${run.id}`} key={run.id}>
                <span>
                  <Clock3 aria-hidden="true" size={14} /> {new Date(run.createdAt).toLocaleString()}
                </span>
                <strong>{run.prompt}</strong>
                <small>
                  {run.outputCount} models, {run.insightCount} insights, {run.failureCount} failures
                </small>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
