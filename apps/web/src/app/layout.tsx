import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { SessionSwitcher } from "../components/session-switcher";
import { showDevelopmentSurfaces } from "../lib/mvp";
import { getDevAuthMode } from "../lib/session";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prism Private Beta",
  description: "A rough private beta for diffing flagship LLM outputs on the same prompt."
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const exposeDevSurfaces = showDevelopmentSurfaces();
  const authMode = exposeDevSurfaces ? await getDevAuthMode() : null;

  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">
            Prism
          </Link>
          <div className="beta-tooltip-shell">
            <button aria-describedby="beta-tooltip" className="beta-badge" type="button">
              Private beta
            </button>
            <div className="beta-tooltip" id="beta-tooltip" role="tooltip">
              Prism is intentionally lean right now: curated SOTA examples first, with live workbench runs, BYO keys,
              feedback credits, admin publishing, and a fuller UX coming after the MVP proves the diff story.
            </div>
          </div>
          <nav className="nav" aria-label="Primary">
            <Link href="/">Gallery</Link>
            {exposeDevSurfaces ? (
              <>
                <Link href="/workbench">Workbench</Link>
                <Link href="/runs">Runs</Link>
                <Link href="/admin">Admin</Link>
              </>
            ) : null}
          </nav>
          {authMode === null ? null : <SessionSwitcher mode={authMode} />}
        </header>
        {children}
      </body>
    </html>
  );
}
