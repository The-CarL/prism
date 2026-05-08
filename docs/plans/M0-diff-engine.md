# M0 Plan: Diff Engine In Isolation

## Goal

Build Prism's core differentiator before provider integrations or UI polish. M0 proves that multiple LLM outputs can be normalized, aligned, and represented as a useful comparison artifact.

## Scope

M0 is limited to local fixtures and deterministic tests. It does not call live provider APIs, require auth, or render a polished web UI.

## Deliverables

- `packages/diff-engine` package
- Public TypeScript API for comparing outputs
- Fixture format for one prompt and multiple model outputs
- Comparison artifact schema
- Tests for known model-output difference patterns
- Minimal CLI or scriptable harness for generating JSON artifacts

## Engine Responsibilities

1. Normalize raw model text into structural units.
2. Preserve markdown-aware blocks such as paragraphs, headings, lists, code blocks, and tables.
3. Align comparable units across model outputs.
4. Classify differences with an initial taxonomy.
5. Produce a renderable comparison artifact.

## Initial Difference Taxonomy

- `same`: aligned content with no meaningful difference
- `wording`: same broad meaning, different phrasing
- `omission`: one or more models omit material present elsewhere
- `addition`: one or more models add material not present elsewhere
- `contradiction`: incompatible claims or answers
- `structure`: different organization, ordering, or format
- `style`: tone, verbosity, punctuation, or rhetorical differences
- `refusal`: refusal or policy-boundary behavior
- `unknown`: insufficient confidence

## Fixture Categories

- Paraphrase
- Contradiction
- Omission
- Reordering
- Markdown list
- Code answer
- Refusal behavior
- Creative writing

## Non-Goals

- Live model calls
- Embedding API integration
- React components
- Authentication
- Provider model registry
- Persistent storage

## Implementation Notes

Start with a layered local engine:

```txt
raw output
  -> block parser
  -> lexical similarity alignment
  -> text diff hints
  -> divergence labels
  -> comparison artifact
```

Add an embedding abstraction early, but do not require a live embedding provider in M0.

## Done Definition

- `pnpm --filter @prism/diff-engine typecheck` passes.
- `pnpm --filter @prism/diff-engine test` passes.
- At least three fixtures produce stable snapshot-like artifacts.
- The artifact is documented well enough for the future web app to consume.

## Current Build Notes

Initial implementation is underway on `codex/m0-diff-engine`.

Implemented:

- Markdown-aware block parser
- Lexical block similarity
- Greedy cross-output alignment with reordered-block detection
- Heuristic difference classifier
- Seed fixtures for paraphrase, contradiction, refusal behavior, omission, markdown lists, code, and creative writing
- CLI harness for fixture-to-artifact generation
- Snapshot-style fixture summary tests
- Semantic provider type boundary for later embedding-backed alignment
- Merging for similar insertion blocks shared by multiple non-reference outputs

Still needed before M0 is truly complete:

- Full artifact snapshot tests once the schema settles
- Better code-aware difference labels
