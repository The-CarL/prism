import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ComparisonRunView } from "../../../components/comparison-run-view";
import { getExhibit, getExhibits } from "../../../lib/exhibits";
import { getPublishedGalleryExhibit } from "../../../lib/local-gallery";
import { mvpModelSet } from "../../../lib/model-metadata";
import { showDevelopmentSurfaces } from "../../../lib/mvp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface ExhibitPageProps {
  params: Promise<{
    id: string;
  }>;
}

export function generateStaticParams() {
  return getExhibits().map((exhibit) => ({ id: exhibit.id }));
}

export default async function ExhibitPage({ params }: ExhibitPageProps) {
  const { id } = await params;
  const exhibit = getExhibit(id) ?? (showDevelopmentSurfaces() ? await getPublishedGalleryExhibit(id) : null);

  if (exhibit == null) {
    notFound();
  }

  const { artifact } = exhibit;

  return (
    <main>
      <section className="detail-band">
        <Link className="back-link" href="/">
          <ArrowLeft aria-hidden="true" size={17} />
          <span>Gallery</span>
        </Link>

        <div className="detail-heading">
          <div>
            <p className="eyebrow">{exhibit.category}</p>
            <h1>{exhibit.title}</h1>
            <p className="lede">{exhibit.observation}</p>
          </div>
          <div className="summary-panel">
            {mvpModelSet.map((model) => (
              <span key={model.provider}>{model.model}</span>
            ))}
          </div>
        </div>

        <div className="prompt-panel">
          <p className="panel-label">Prompt</p>
          <p>{artifact.prompt}</p>
        </div>

        {exhibit.analysis ? (
          <div className="difference-strip" aria-label="Analysis summary">
            {exhibit.analysis.keyTakeaways.slice(0, 4).map((takeaway) => (
              <span key={takeaway}>{takeaway}</span>
            ))}
          </div>
        ) : null}
      </section>

      <section className="diff-band" aria-labelledby="behavior-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Behavior readout</p>
            <h2 id="behavior-heading">Raw Outputs And Analysis</h2>
          </div>
        </div>

        <ComparisonRunView
          analysis={exhibit.analysis}
          analysisFailure={exhibit.analysisFailure}
          artifact={artifact}
          failures={[]}
          outputs={artifact.outputs}
        />
      </section>
    </main>
  );
}
