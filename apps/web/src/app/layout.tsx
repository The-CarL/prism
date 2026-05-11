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
            <span className="brand-mark" aria-hidden="true" />
            <span>
              Prism <em>0.4</em>
            </span>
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
            <Link aria-current="page" href="/">
              Gallery
            </Link>
            <Link href="/#models">Models</Link>
            {exposeDevSurfaces ? (
              <>
                <Link href="/workbench">Workbench</Link>
                <Link href="/runs">Runs</Link>
                <Link href="/admin">Admin</Link>
              </>
            ) : null}
          </nav>
          <span className="kbd" aria-label="Command palette coming soon">
            ⌘ K
          </span>
          {authMode === null ? null : <SessionSwitcher mode={authMode} />}
        </header>
        {children}
        <footer className="site-footer" id="about">
          <span>PRISM · v0.4 · 2026</span>
          <span>·</span>
          <Link href="/">About the project</Link>
          <Link href="/">Methodology</Link>
          <span className="footer-spacer" />
          <span>Frontier model registry · expanding</span>
        </footer>
      </body>
    </html>
  );
}
