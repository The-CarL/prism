# Architecture

## Product Shape

Prism is a gallery-first web app with an authenticated workbench and role-gated admin studio. It is hosted separately from Forge at `prism.carloperottino.com`.

The architecture should keep the diff engine independent from provider integrations and UI rendering. Provider calls, streaming aggregation, gallery publishing, and admin workflows all feed or consume comparison artifacts.

## Core Data Flow

```txt
Prompt
  -> Prompt Execution Engine
  -> Provider Adapters
  -> Normalized Model Outputs
  -> Diff Analysis Engine
  -> Comparison Artifact
  -> Gallery or Workbench Viewer
```

## Runtime Components

### Web App

The web app owns the gallery, comparison viewer, workbench, account surfaces, and admin studio. It should call backend APIs rather than embedding provider-specific execution behavior in UI components.

### API Service

The API service owns auth-aware request handling, run creation, prompt catalog reads, feedback submission, quota decisions, and admin operations.

### Worker

The worker executes long-running model comparisons. It calls provider adapters, stores normalized outputs, invokes the diff engine, and persists the comparison artifact.

### Database

Postgres should store users, roles, prompt catalog metadata, run state, feedback, credits, quotas, saved-key metadata, and model registry records.

### Object Storage

S3 should store large artifacts such as raw output bundles, comparison artifacts, exports, and precomputed gallery data when they are too large or awkward for relational rows.

### Queue

SQS should decouple workbench/API requests from provider execution and diff analysis.

## Backend Modules

### Prompt Execution Engine

Submits one prompt to multiple providers, normalizes streaming and non-streaming results, handles provider errors, and records raw output metadata.

### Diff Analysis Engine

Consumes completed outputs, aligns structural and semantic units, classifies differences, and produces a renderable comparison artifact.

### Model Registry

Tracks flagship model candidates, provider metadata, manual overrides, discovery sources, and confidence levels.

### Quota And Credit Engine

Determines whether a user can run a comparison, records credit debits, enforces BYO and platform-funded limits, and protects provider budget.

### Catalog Engine

Manages curated prompt exhibits, published comparisons, categories, tags, and editorial observations.

### Admin Studio

Provides role-gated workflows for model registry changes, gallery exhibit drafting, publishing, feedback review, credits, and run inspection. The current web app starts with local draft storage, but the intended persistence layer is Postgres with auditable admin mutations.

## Auth And Roles

Cognito with Google sign-in is the preferred initial auth path. Prism should support at least:

- Anonymous visitor
- Signed-in user
- Admin

Later roles may include curator or reviewer if admin workflows become too broad.

## BYO Key Handling

Users can provide provider keys per run or optionally save encrypted keys. Prism must never log keys, return saved key values to the frontend, or store plaintext provider credentials.

Saved keys should use envelope encryption through AWS KMS or a comparable AWS-native mechanism. Users must be able to delete saved keys.

## Local Testing

Local mode must support end-to-end comparison without live provider APIs:

- Fake provider adapter returns fixture outputs.
- Replay provider adapter replays prior run artifacts.
- Live provider adapter calls real APIs when keys are available.

This allows local tests to exercise prompt execution, diffing, persistence boundaries, and UI rendering without spending provider budget.

## Current Local Development Shape

The current web app uses a file-backed local store as a stand-in for the future database and object storage boundary:

- `apps/web/.prism-data/runs`: saved Workbench comparison artifacts
- `apps/web/.prism-data/gallery`: local gallery exhibits published from saved runs
- `apps/web/.prism-data/admin/model-drafts`: model registry drafts created in Admin Studio
- `apps/web/.prism-data/admin/exhibit-drafts`: gallery draft records created in Admin Studio
- `apps/web/.prism-data/quotas`: local Workbench quota counters by development user

The provisional local API routes are:

- `POST /api/workbench/run`
- `GET /api/workbench/quota`
- `GET /api/workbench/runs`
- `POST /api/auth/dev-session`
- `GET /api/admin/model-drafts`
- `POST /api/admin/model-drafts`
- `GET /api/admin/exhibit-drafts`
- `POST /api/admin/exhibit-drafts`
- `POST /api/admin/gallery/publish-run`

These routes are intentionally not the final public API shape. Before production backend work, migrate them behind versioned routes and an auth/session boundary.

Workbench responses currently separate three concerns:

- Raw provider outputs are always shown first in OpenAI, Anthropic, and Google cards.
- GPT-5.5 analysis produces the human behavior readout and highlight metadata.
- The deterministic diff artifact remains available as a debug/audit layer for engine development.

Seeded gallery exhibits follow the same shape. Their raw outputs come from deterministic fixtures, while their GPT-5.5 analyses are stored as JSON under `apps/web/src/data/exhibit-analyses` and can be regenerated with `scripts/generate-gallery-analyses.mjs`.

## API Versioning

API routes should use stable version namespaces such as:

```txt
/api/v1/runs
/api/v1/prompts
/api/v1/catalog
/api/v1/feedback
/api/v1/admin
```

API versions should not be tied directly to git branch names.

## Deployment Shape

Initial AWS target:

- Cognito for auth
- ECS or App Runner for the web/API service
- ECS worker or Lambda worker for queued comparisons
- Aurora Serverless v2 Postgres
- SQS for jobs
- S3 for artifacts
- KMS for saved provider key encryption

Keep the first deployment intentionally small: one app service, one worker, one queue, one database, one bucket.
