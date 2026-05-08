# Prism

Diff flagship LLM outputs on the same prompt. Bring your own keys. See exactly where the models disagree.

Prism is a gallery and workbench for comparing flagship model behavior. It runs one prompt against current top-tier models from major providers, aligns the outputs, and surfaces meaningful differences in claims, structure, style, refusal behavior, assumptions, and reasoning.

Most model comparison tools place outputs side by side and leave the reader to squint. Prism is built around the diff.

## Status

Early project. The local scaffold now has the core diff engine, a GPT-5.5-hydrated seeded gallery with 25 richer multi-paragraph exhibits, live OpenAI/Anthropic/Google workbench, raw response cards, major-difference and major-similarity analysis sections, focused evidence highlight mode, saved local run artifacts, run-to-gallery publishing, development auth roles, local run quotas, and a file-backed admin draft studio. The MVP model target set is OpenAI `gpt-5.5`, Anthropic `claude-opus-4-7`, and Google `gemini-3.1-pro-preview`.

This is not production-ready yet: auth, roles, durable database persistence, credits, rate limits, deployment, and the major UX redesign are still ahead. For a lean Vercel MVP, production can run as a static-gallery surface while Workbench, Runs, and Admin stay hidden behind development flags.

## Product Shape

Prism will be hosted at `prism.carloperottino.com` and linked from Forge as a separate catalog item. Forge remains the portfolio site; Prism owns its own app surface, authentication, prompt gallery, backend execution, and admin controls.

The app has three core surfaces:

- **Gallery:** curated, precomputed exhibits showing how flagship models differ on standard prompts.
- **Workbench:** authenticated, gated custom comparisons using BYO provider keys or platform-funded credits.
- **Admin Studio:** role-gated operations for prompt curation, feedback review, credit grants, model registry updates, and run inspection.

## Principles

- Build the diff engine first.
- Treat model differences as evidence, not leaderboard theater.
- Make BYO keys possible and trustworthy.
- Support platform-funded credits with strong cost controls.
- Keep local end-to-end testing first-class.
- Prefer boring architecture until complexity earns its keep.

## Packages

- `packages/diff-engine`: alignment, divergence detection, and comparison artifact generation.
- `packages/providers`: model provider adapter interfaces and execution normalization.
- `packages/model-registry`: flagship model metadata, heuristics, overrides, and confidence.
- `packages/prompt-library`: curated prompt definitions and validation.
- `packages/shared`: shared TypeScript types and utilities.
- `apps/web`: gallery, workbench, account, and admin web app.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Privacy and Keys](docs/PRIVACY.md)
- [Auth Boundary](docs/AUTH.md)
- [Design Session Notes](docs/DESIGN_SESSION.md)
- [Feature Design Reset](docs/FEATURE_DESIGN_RESET.md)
- [M0 Plan](docs/plans/M0-diff-engine.md)
- [M1 Plan](docs/plans/M1-auth-gallery.md)
- [M2 Plan](docs/plans/M2-byo-workbench.md)
- [M3 Plan](docs/plans/M3-credits-feedback.md)
- [M4 Plan](docs/plans/M4-admin-ops.md)

## Development

This repository uses pnpm workspaces.

```sh
corepack pnpm install
corepack pnpm typecheck
corepack pnpm test
corepack pnpm --filter @prism/web dev --port 3000
```

Local app data is written under `apps/web/.prism-data/` during development. Provider keys belong in `apps/web/.env.local` when running the Next.js app locally.

## License

MIT
