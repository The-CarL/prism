# M2 Plan: BYO-Key Workbench

## Goal

Allow signed-in users to run custom comparisons with their own provider keys.

## Scope

M2 introduces live provider execution, queued runs, normalized output storage, and workbench display. Per-run provider keys come first. Saved encrypted keys can be implemented if the security foundation is ready.

## Deliverables

- Workbench prompt form
- Provider adapter interface implementation for the first providers
- Run orchestration API
- Queue-backed worker
- BYO per-run key handling
- Rate limits for all custom runs
- Completed run viewer using the comparison artifact

## Key Handling

Per-run keys are submitted for a single run and are not persisted. Saved keys require encryption, deletion, redaction, and audit behavior before release.

Initial live provider scope is OpenAI, Anthropic, and Google. Other providers should wait until the insight/readout experience is strong with these three.

Local live runs use server-side environment keys:

- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `GOOGLE_API_KEY` or `GEMINI_API_KEY`

Model IDs are configurable with `PRISM_OPENAI_MODEL`, `PRISM_ANTHROPIC_MODEL`, and `PRISM_GOOGLE_MODEL`.

MVP SOTA defaults:

- OpenAI: `gpt-5.5` with `PRISM_OPENAI_REASONING_EFFORT=xhigh`
- Anthropic: `claude-opus-4-7` with `PRISM_ANTHROPIC_THINKING_TYPE=adaptive` and `PRISM_ANTHROPIC_EFFORT=high`
- Google: `gemini-3.1-pro-preview` with `PRISM_GOOGLE_THINKING_LEVEL=high`

`PRISM_MAX_OUTPUT_TOKENS` defaults to `2000` for SOTA gallery-quality captures. Override these values locally when doing low-cost smoke tests.

## Rate Limits

BYO-key runs still consume Prism infrastructure. Limits should include prompt length, output token cap, concurrent runs, daily run count, and worker timeout.

## Non-Goals

- Platform-funded runs
- Feedback credit grants
- Broad provider coverage
- Fully automated flagship detection

## Done Definition

- A signed-in user can submit a prompt with BYO keys.
- Worker executes provider calls and stores normalized outputs.
- Diff engine runs on completed outputs.
- User can view the completed comparison.
- Failed providers produce structured errors without failing the whole run.

## Current Build Notes

Implemented locally:

- Workbench prompt form
- Live provider adapters for OpenAI, Anthropic, and Google
- Server-side environment-key execution for local testing
- Structured provider failure reporting
- Raw OpenAI/Anthropic/Google response cards shown before analysis
- GPT-5.5 analysis pass with extended reasoning configuration
- Toggleable analysis highlights over the raw provider text
- Deterministic comparison artifact retained as a debug layer
- File-backed saved run artifacts under `apps/web/.prism-data/runs`
- Saved run pages at `/runs` and `/runs/[id]`
- Development session gating for Workbench APIs
- File-backed local daily quota for User mode, with Admin bypass for testing

Still needed before M2 is complete:

- Authenticated user boundary
- BYO per-run key entry
- Optional saved-key encryption/deletion flow
- Queue-backed worker
- Run state lifecycle
- More complete prompt/output guardrails
- Production per-user and per-IP rate limits
