import { AccessPanel } from "../../components/access-panel";
import { canRunWorkbench, getPrismSession } from "../../lib/session";
import { WorkbenchClient } from "./workbench-client";

export default async function WorkbenchPage() {
  const session = await getPrismSession();

  if (!canRunWorkbench(session)) {
    return (
      <main>
        <section className="detail-band">
          <p className="eyebrow">Experimental beta workbench</p>
          <h1 className="workbench-title">Run OpenAI, Anthropic, and Google on one prompt.</h1>
          <p className="lede">Custom runs are available in this rough beta behind a temporary local session gate.</p>
        </section>
        <AccessPanel
          body="Use the local auth switcher in the header to move into User or Admin mode. Later this will be backed by Cognito and per-user quotas."
          title="User access required."
        />
      </main>
    );
  }

  return (
    <main>
      <section className="detail-band">
        <p className="eyebrow">Experimental beta workbench</p>
        <h1 className="workbench-title">Run OpenAI, Anthropic, and Google on one prompt.</h1>
        <p className="lede">
          This is a rough proving-ground for the core Prism loop: raw model outputs first, AI analysis second, and lots
          of product decisions still open.
        </p>
      </section>
      <WorkbenchClient />
    </main>
  );
}
