# M5 Plan: Semantic Diff Upgrade

## Goal

Upgrade the diff engine from structural/text alignment toward semantic-aware comparison.

## Scope

M5 introduces embedding-backed alignment and richer difference classification behind abstractions created in M0.

## Deliverables

- Embedding provider abstraction
- Hosted or local embedding implementation
- Semantic block alignment
- Confidence scores
- Richer classification explanations
- Regression fixtures showing improvements over text-only alignment

## Candidate Difference Classes

- Contradiction
- Different assumption
- Unsupported claim
- Specificity difference
- Hedging difference
- Refusal difference
- Tone difference
- Structure difference
- Formatting difference

## Non-Goals

- Claims of objective model ranking
- Fully automatic truth adjudication
- Provider-specific judging bias baked into the engine

## Done Definition

- Semantic alignment improves known hard fixtures.
- The engine can explain why it classified a difference.
- The web viewer can surface confidence without pretending certainty.
