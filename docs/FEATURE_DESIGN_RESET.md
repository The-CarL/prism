# Feature Design Reset

Prism has enough working pieces to learn from: a diff engine, seeded gallery, live Workbench, and local Admin Studio. Before turning this into a public product, the project needs a full feature design pass.

## When To Do This

Do the reset after the live Workbench can reliably produce useful artifacts from OpenAI, Anthropic, and Google, and before adding production auth, credits, billing-like limits, or a real database schema.

## Goal

Define the product experience as a complete system instead of a sequence of implementation slices.

The reset should answer:

- What is the first-session user journey?
- What does a great gallery exhibit look like?
- What does a great live comparison result look like?
- What is hidden by default versus available as evidence?
- How do users earn trust in the diff engine?
- What does feedback unlock?
- What does admin publishing actually mean?
- What must be persisted for history, audit, and sharing?

## Feature Surfaces To Design

### Gallery

- Landing gallery
- Category browsing
- Featured exhibit
- Exhibit detail
- Evidence/highlights
- Raw output/audit access
- Share/export behavior

### Workbench

- Prompt composer
- Provider/model selection
- BYO key entry and saved-key state
- Run progress
- Failure handling
- Result view
- Run history
- Export/import

### Admin Studio

- Model registry management
- Gallery exhibit draft creation
- Run-to-gallery publish flow
- Editorial notes
- Feedback review
- Credit grants
- Run/cost/failure inspection
- Audit log

### Account And Access

- Anonymous gallery
- Signed-in user state
- BYO-key eligibility
- Platform-credit eligibility
- Admin role

## Design Artifacts To Produce

- Information architecture
- Data model map
- Page/state inventory
- Main user flows
- Admin flows
- Rate/cost guardrail policy
- Privacy/key handling spec
- UI wireframes
- Copy and terminology guide

## Current Implementation Notes

Current UI is intentionally provisional. It exists to generate product learning and should not be treated as final visual direction.

Useful things to preserve:

- Gallery-first framing
- Insight-first result pages
- Provider behavior notes
- Evidence snippets with highlights
- Alignment audit as a secondary/debug layer
- Local-first testing through fixtures and env-key live runs

Likely redesign areas:

- Navigation and page hierarchy
- Density and visual rhythm
- Better comparison semantics
- Run history and saved artifacts
- Admin publishing workflow
- Stronger distinction between curated gallery and user Workbench runs
