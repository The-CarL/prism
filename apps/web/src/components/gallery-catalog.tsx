"use client";

import type { DifferenceKind } from "@prism/diff-engine";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import type { Exhibit } from "../lib/exhibits";

interface GalleryCatalogProps {
  exhibits: Exhibit[];
}

const allCategory = "All";

export function GalleryCatalog({ exhibits }: GalleryCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState(allCategory);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const exhibit of exhibits) {
      const category = normalizeCategory(exhibit.category);
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }

    return [
      { category: allCategory, count: exhibits.length },
      ...[...counts.entries()]
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([category, count]) => ({ category, count }))
    ];
  }, [exhibits]);

  const filteredExhibits =
    selectedCategory === allCategory
      ? exhibits
      : exhibits.filter((exhibit) => normalizeCategory(exhibit.category) === selectedCategory);

  return (
    <>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Curated beta exhibits</p>
          <h2 id="gallery-heading">Model differences in progress</h2>
        </div>
        <div className="category-strip filter-strip" aria-label="Filter exhibits by category">
          {categories.map(({ category, count }) => (
            <button
              aria-pressed={selectedCategory === category}
              className={selectedCategory === category ? "active" : ""}
              key={category}
              onClick={() => setSelectedCategory(category)}
              type="button"
            >
              <span>{category}</span>
              <small>{count}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-count" aria-live="polite">
        Showing {filteredExhibits.length} of {exhibits.length}
      </div>

      <div className="exhibit-grid">
        {filteredExhibits.map((exhibit) => {
          const differences = dominantDifferences(exhibit);

          return (
            <article className="exhibit-card" key={exhibit.id}>
              <div className="card-topline">
                <span>{normalizeCategory(exhibit.category)}</span>
                <span>OpenAI / Anthropic / Google</span>
              </div>
              <h3>{exhibit.title}</h3>
              <p>{exhibit.observation}</p>
              {exhibit.analysis?.keyTakeaways[0] ? (
                <div className="behavior-preview">
                  <span>Readout signal</span>
                  <strong>{exhibit.analysis.keyTakeaways[0]}</strong>
                </div>
              ) : exhibit.artifact.insights[0] ? (
                <div className="behavior-preview">
                  <span>Readout signal</span>
                  <strong>{exhibit.artifact.insights[0].title}</strong>
                </div>
              ) : null}
              <div className="metric-row" aria-label="Difference summary">
                {differences.map(([kind, count]) => (
                  <span key={kind}>
                    {formatDifference(kind)} {count}
                  </span>
                ))}
              </div>
              <Link className="card-link" href={`/exhibits/${exhibit.id}`}>
                <span>Open beta exhibit</span>
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </article>
          );
        })}
      </div>
    </>
  );
}

function normalizeCategory(category: string): string {
  return category
    .trim()
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function dominantDifferences(exhibit: Exhibit): Array<[DifferenceKind, number]> {
  return Object.entries(exhibit.artifact.summary.differences)
    .filter((entry): entry is [DifferenceKind, number] => entry[1] > 0)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3);
}

function formatDifference(kind: DifferenceKind): string {
  return kind
    .split("-")
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}
