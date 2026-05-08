# Design Session Notes

## Product Intent

Prism is a hosted web app for observing how flagship LLMs differ when given the same prompt. It is not a leaderboard and should not claim that one model is globally best. The core promise is evidence: aligned outputs, surfaced differences, and curated examples that make model behavior easier to inspect.

Prism will live at `prism.carloperottino.com` and be linked from Forge as a portfolio catalog item. Forge remains separate from Prism.

## Agreed Direction

Prism should lead with a gallery of curated, precomputed model comparisons. The gallery gives users an immediate way to understand the product without signing up, bringing keys, or spending provider budget.

The workbench is an authenticated, gated surface for custom prompts. Users can unlock workbench runs by bringing their own provider keys or by spending platform-funded credits.

Admin controls are part of the product, not an afterthought. Prism needs role-aware management for prompt curation, feedback review, credit grants, model registry overrides, run inspection, and cost controls.

## Core Product Surfaces

### Gallery

The gallery is a museum of model differences. It contains curated prompt exhibits across categories such as creative writing, refusals, reasoning, code, STEM, factuality, humor, and structured output.

Each exhibit should include the prompt, selected models, raw outputs, aligned diff artifact, editorial observations, tags, model metadata, and the date the comparison was run.

### Workbench

The workbench allows signed-in users to run their own prompts against selected flagship models. Runs can be funded with BYO provider keys or platform credits.

BYO-key runs use the user's provider credentials and still consume Prism infrastructure. Platform-credit runs use Prism-funded provider credentials and require stricter prompt, token, cost, and rate limits.

### Admin Studio

The admin studio supports operating the product without direct database edits. It should eventually include prompt management, feedback review, credit grants, model registry management, failed-run inspection, and cost/rate limit controls.

## Key Decisions

- Lead with the gallery, not the workbench.
- Support auth from the beginning.
- Use Google sign-in through Cognito unless later project priorities favor faster third-party auth.
- Allow users to choose per-run BYO keys or saved encrypted keys.
- Use platform-funded credits, but introduce them after run accounting and rate limits exist.
- Keep local end-to-end testing first-class with fake and replay provider adapters.
- Build the diff engine before UI polish, provider breadth, or flagship discovery automation.

## Open Tradeoffs

### AWS vs. Faster Managed Stack

AWS is the preferred direction because the backend architecture is part of the learning and portfolio value. The first AWS deployment should remain boring: one app/API service, one worker, one queue, one database, one bucket, and Cognito auth.

### Saved Provider Keys

Saved keys improve the user experience but increase trust and security requirements. The design should support both per-run keys and saved encrypted keys, with saved keys implemented only when encryption, deletion, redaction, and audit behavior are in place.

### Credits Economics

Credit economics should be simple at first. A useful starting point is run-based credits rather than provider-token accounting. Provider-token limits can still cap maximum cost per run internally.

## Vocabulary

- Use **differences** as the neutral product term.
- Use **disagreements** for actual contradictions or incompatible claims.
- Use **credits** for Prism-funded app units.
- Avoid calling app credits "tokens" because model providers already use that term.
