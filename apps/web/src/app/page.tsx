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
          <p className="eyebrow">Beta · Read-only</p>
          <h1>
            One prompt.
            <br />
            Every frontier model.
            <br />
            <span className="spectrum-text">See the difference.</span>
          </h1>
          <p className="lede">
            A curated gallery of how leading models answer the same question, with the analysis that shows where they
            diverge.
          </p>
          <p className="lede lede-muted">Not a leaderboard. No winner. Just the difference.</p>
          <div className="core-question">
            Every exhibit asks:
            <br />
            <strong>What did the models do differently, and why does it matter?</strong>
          </div>
        </div>
        <aside className="model-registry" id="models" aria-label="Model registry">
          <h2>
            Model registry <span>expanding</span>
          </h2>
          <div className="registry-row-list">
            {mvpModelSet.map((model) => (
              <div className={`registry-row provider-${model.provider}`} key={model.provider}>
                <span className="provider-mark" aria-hidden="true" />
                <div>
                  <strong>{model.displayName}</strong>
                  <span>{model.model}</span>
                </div>
                <div className="registry-config">
                  {model.config.slice(0, 2).map((item) => (
                    <span key={`${model.provider}-${item.label}`}>
                      {item.label} {item.value}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="registry-foot">
            <span className="first-party-badge">first-party</span>
            <span>invoked directly by Prism · more models on the way</span>
          </div>
        </aside>

        <div className="beta-strip">
          <span className="label">Private beta</span>
          <span>Curated gallery now. Workbench, BYO keys, feedback credits, and admin publishing are coming next.</span>
          <span className="beta-strip-spacer" />
          <span>rough by design</span>
        </div>
      </section>

      <section className="catalog-band" aria-labelledby="gallery-heading">
        <GalleryCatalog exhibits={exhibits} />
      </section>
    </main>
  );
}
