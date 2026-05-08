import { LockKeyhole, MessageSquareText, ShieldCheck } from "lucide-react";

import { GalleryCatalog } from "../components/gallery-catalog";
import { getExhibits } from "../lib/exhibits";
import { listPublishedGalleryExhibits } from "../lib/local-gallery";
import { mvpModelSet } from "../lib/model-metadata";
import { showDevelopmentSurfaces } from "../lib/mvp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function HomePage() {
  const exposeDevSurfaces = showDevelopmentSurfaces();
  const exhibits = [...(exposeDevSurfaces ? await listPublishedGalleryExhibits() : []), ...getExhibits()];

  return (
    <main>
      <section className="intro-band">
        <div className="intro-copy">
          <p className="eyebrow">Private beta preview</p>
          <h1>Diff flagship LLM outputs on the same prompt.</h1>
          <p className="lede">
            Prism is intentionally lean for the MVP: highly curated examples, raw SOTA outputs, and focused analysis of
            where the models behave differently.
          </p>
        </div>
        <aside className="account-panel" aria-label="Account status">
          <div>
            <p className="panel-label">MVP surface</p>
            <strong>Curated gallery first</strong>
          </div>
          <div className="access-row">
            <LockKeyhole aria-hidden="true" size={18} />
            <span>Live workbench stays out of the lean launch</span>
          </div>
          <div className="access-row">
            <MessageSquareText aria-hidden="true" size={18} />
            <span>Feedback credits come after the gallery story lands</span>
          </div>
          <div className="access-row">
            <ShieldCheck aria-hidden="true" size={18} />
            <span>Examples show model slugs, config, and invocation status</span>
          </div>
        </aside>
      </section>

      <section className="model-set-band" aria-labelledby="model-set-heading">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">SOTA target set</p>
            <h2 id="model-set-heading">First-party model calls for MVP exhibits</h2>
          </div>
        </div>
        <div className="model-set-grid">
          {mvpModelSet.map((model) => (
            <article className="model-set-card" key={model.provider}>
              <div>
                <span>{model.displayName}</span>
                <strong>{model.model}</strong>
              </div>
              <p>{model.invocationPath}</p>
              <div className="config-chip-row">
                {model.config.map((item) => (
                  <span key={`${model.provider}-${item.label}`}>
                    {item.label}: {item.value}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="catalog-band" aria-labelledby="gallery-heading">
        <GalleryCatalog exhibits={exhibits} />
      </section>
    </main>
  );
}
