# @prism/diff-engine

Core comparison engine for Prism.

This package turns multiple model outputs for one prompt into a renderable comparison artifact. It must remain independent of React, provider SDKs, auth, persistence, and deployment concerns.

## Current M0 Shape

The M0 engine is local and deterministic:

```txt
raw model outputs
  -> markdown-aware block parser
  -> lexical block similarity
  -> cross-output alignment
  -> heuristic difference classification
  -> comparison artifact
```

The classifier is intentionally humble. It labels obvious local signals such as exact matches, wording differences, additions, omissions, reordered structure, numeric contradictions, verbosity/style spread, and refusal behavior. Semantic embeddings and claim-level analysis are later milestones.

## Fixture CLI

After building the package:

```sh
corepack pnpm --filter @prism/diff-engine build
node packages/diff-engine/dist/cli.js packages/diff-engine/fixtures/paraphrase.json
```

To write an artifact:

```sh
node packages/diff-engine/dist/cli.js packages/diff-engine/fixtures/paraphrase.json --out artifact.json
```

## Artifact Contract

The public API is `compareOutputs(input)`. It returns:

- `outputs`: original model outputs
- `blocks`: parsed structural blocks
- `alignments`: aligned cells across outputs with difference labels
- `summary`: counts by difference kind

The web app should render this artifact instead of re-deriving comparison logic in React.
