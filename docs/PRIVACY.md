# Privacy And Keys

## BYO Provider Keys

Prism supports bring-your-own provider keys so users can run custom comparisons without Prism paying model provider costs.

Users should be able to choose between:

- Per-run keys, used for one comparison and never stored.
- Saved keys, encrypted at rest and reusable across future runs.

## Requirements

Prism must never store plaintext provider keys, log provider keys, expose saved key values back to the frontend, or include provider keys in run artifacts.

Users must be able to delete saved provider keys.

Saved key records should store metadata such as provider, display label, creation date, and last-used date, but not the secret value.

## Platform-Funded Runs

Platform-funded runs use Prism-managed provider credentials and spend user credits. These runs require stricter cost and abuse controls than BYO-key runs.

Controls should include maximum prompt length, maximum output tokens, per-user run limits, provider/model allowlists, concurrency limits, and admin-visible spend metrics.

## Feedback

Feedback can earn users credits, but feedback content should be treated as user-generated content. Admin review should be available before credit grants become meaningful or costly.
