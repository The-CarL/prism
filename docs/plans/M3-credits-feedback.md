# M3 Plan: Credits And Feedback Loop

## Goal

Introduce platform-funded runs with a feedback-driven credit system.

## Scope

M3 adds a credit ledger, feedback submissions, admin review, and tightly bounded platform-funded execution.

## Deliverables

- Feedback submission flow
- Credit ledger
- Admin feedback review
- Credit grant controls
- Platform-funded run path
- Cost guardrails and budget caps

## Credit Model

Start with run-based credits rather than exposing provider-token math to users. Internally, each platform-funded run should still have token, model, and provider cost limits.

## Controls

- Maximum prompt length
- Maximum output tokens
- Daily platform-funded run limit
- Provider/model allowlist
- Per-user concurrency limit
- Global daily budget cap
- Admin-visible usage signals

## Non-Goals

- Automated feedback quality scoring
- Public billing
- Paid subscriptions

## Done Definition

- Users can submit feedback.
- Admins can approve feedback and grant credits.
- Users can spend credits on platform-funded runs.
- Credits are debited transactionally.
- Cost and abuse limits are enforced before jobs are queued.
