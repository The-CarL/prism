# Roadmap

## M0: Diff Engine In Isolation

Build the core comparison engine before UI polish or provider integrations.

Done means `packages/diff-engine` can compare fixture outputs for the same prompt, produce a stable comparison artifact, and run tests for structural alignment, paraphrase, contradiction, omission, reordering, code, and markdown lists.

Deliverable: local CLI or test harness that accepts fixture outputs and emits a JSON comparison artifact.

Current state: substantially implemented with deterministic fixtures, tests, and a reusable comparison artifact. Semantic embedding-backed alignment remains a later upgrade.

## M1: Authenticated Gallery Foundation

Create the hosted app shell with auth, roles, and precomputed gallery exhibits.

Done means users can browse curated gallery exhibits, sign in through Cognito/Google, and see role-aware navigation. Admin-only routes can be skeletal but must be protected.

Deliverable: gallery-first web app with seeded comparison exhibits from fixtures.

Current state: partially implemented locally. Public gallery and exhibit pages exist, seeded exhibits render from fixtures, and local file-backed gallery exhibits can be published from saved Workbench runs. Auth and role protection are not implemented.

## M2: BYO-Key Workbench

Allow signed-in users to run custom comparisons using their own provider keys.

Done means the workbench can submit a prompt, run through provider adapters, collect outputs, run the diff engine, and display the comparison artifact. Per-run BYO keys should work before saved keys are required.

Deliverable: authenticated custom run flow with infrastructure and rate limits.

Current state: partially implemented locally. The Workbench runs live OpenAI, Anthropic, and Google calls from server-side env keys, saves run artifacts to disk, and exposes saved run pages. BYO per-user key entry, auth, queues, and rate limits are not implemented.

## M3: Credits And Feedback Loop

Introduce platform-funded credits and feedback-driven unlocks.

Done means users can submit feedback, admins can review it, credits can be granted, and users can spend credits on tightly limited platform-funded runs.

Deliverable: usable feedback-to-credits loop with cost guardrails.

## Feature Design Reset

Before production auth, persistent credits, or database-backed publishing, pause for a full feature design pass. The current app is intentionally a learning scaffold. The reset should define the finished gallery, Workbench, admin, account, and persistence experience before heavier infrastructure work.

Deliverable: information architecture, page/state inventory, main user flows, admin flows, data model map, UI wireframes, and guardrail policy.

## M4: Admin Studio And Operations

Make Prism operable without direct database edits.

Done means admins can manage prompts, publish gallery exhibits, inspect failed runs, grant credits, update model registry overrides, and view basic cost/rate-limit signals.

Deliverable: internal admin console for product operations.

Current state: partially implemented locally. Admin Studio can create file-backed model registry drafts and gallery exhibit drafts, and saved runs can be published into the local gallery. Auth, audit logs, review states, and database-backed persistence are not implemented.

## M5: Semantic Diff Upgrade

Improve the engine beyond structural/text alignment.

Done means the engine supports embedding-backed semantic alignment behind an abstraction, richer difference classification, confidence scores, and regression fixtures showing improvements over text-only diffing.

Deliverable: examples where Prism catches meaningful model differences that side-by-side viewers miss.
