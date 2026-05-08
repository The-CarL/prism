# @prism/providers

Provider adapter interfaces and execution normalization for Prism.

M1/M2 will add fake, replay, and live provider adapters behind this boundary.

The first live-provider focus is intentionally limited to:

- OpenAI
- Anthropic
- Google

Local development should read keys from:

- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `GOOGLE_API_KEY`

Real secrets belong in `.env.local` or the eventual hosted secret store, never in source control.

MVP SOTA defaults:

- OpenAI: `gpt-5.5` via the Responses API with `reasoning.effort=xhigh`
- Anthropic: `claude-opus-4-7` via the Messages API with `thinking.type=adaptive` and `output_config.effort=high`
- Google: `gemini-3.1-pro-preview` via the Gemini API with `thinkingConfig.thinkingLevel=high`

These defaults are intentionally not the cheapest available models. For low-cost local smoke tests, override the
`PRISM_*_MODEL` values in `.env.local` and lower `PRISM_OPENAI_REASONING_EFFORT`.
