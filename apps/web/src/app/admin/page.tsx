import { AccessPanel } from "../../components/access-panel";
import { getPrismSession, hasRole } from "../../lib/session";
import { AdminStudioClient } from "./studio-client";

export default async function AdminPage() {
  const session = await getPrismSession();

  if (!hasRole(session, "admin")) {
    return (
      <main>
        <section className="detail-band">
          <p className="eyebrow">Beta admin sandbox</p>
          <h1 className="workbench-title">Curate models and gallery exhibits.</h1>
          <p className="lede">Admin tools are provisional and role-gated, even in local development.</p>
        </section>
        <AccessPanel
          body="Use the local auth switcher in the header to move into the Admin role. Cognito will replace this development-only control later."
          title="Admin access required."
        />
      </main>
    );
  }

  return (
    <main>
      <section className="detail-band">
        <p className="eyebrow">Beta admin sandbox</p>
        <h1 className="workbench-title">Curate models and gallery exhibits.</h1>
        <p className="lede">
          This rough local-first studio exists to test the publishing workflow before the real database, review, and
          operations model are designed.
        </p>
      </section>
      <AdminStudioClient />
    </main>
  );
}
