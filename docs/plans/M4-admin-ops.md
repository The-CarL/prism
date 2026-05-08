# M4 Plan: Admin Studio And Operations

## Goal

Make Prism operable through role-gated admin tools instead of direct database edits.

## Scope

M4 expands admin controls for prompt curation, gallery publishing, feedback review, credit management, model registry overrides, and run inspection.

## Deliverables

- Admin dashboard
- Prompt catalog management
- Gallery exhibit publish workflow
- Feedback review queue
- Credit grant and revoke tools
- Model registry override controls
- Run and failure inspection
- Basic usage and cost views

## Admin Actions

Admin actions should be auditable. At minimum, record the actor, action, target, timestamp, and concise payload metadata.

## Non-Goals

- Full analytics warehouse
- Complex billing dashboards
- Multi-tenant organization management

## Done Definition

- Admins can manage the gallery lifecycle.
- Admins can review feedback and grant credits.
- Admins can inspect failed and expensive runs.
- Admins can override model registry selections.
- Important admin mutations are audit-logged.

## Current Build Notes

Initial implementation is underway as a local-first Admin Studio at `/admin`.

Implemented:

- Model registry draft form for OpenAI, Anthropic, and Google
- Gallery exhibit draft form with category, prompt, observation, tags, and provider behavior notes
- File-backed local draft storage under `apps/web/.prism-data/admin`
- Admin draft API routes for listing and creating model/gallery drafts
- Run-to-gallery publish endpoint for saved Workbench artifacts
- Shared TypeScript contracts in `@prism/model-registry` and `@prism/prompt-library`

Still needed before M4 is complete:

- Cognito admin role protection
- Database persistence for drafts and published records
- Review workflow for gallery exhibits
- Model registry override workflow wired into live provider selection
- Audit log for all admin mutations
- Run/cost/failure inspection surfaces
