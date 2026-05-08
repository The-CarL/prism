# M1 Plan: Authenticated Gallery Foundation

## Goal

Create Prism's public identity and authenticated shell around precomputed comparisons.

## Scope

M1 introduces the web app, auth, gallery data model, and seeded exhibits. It should not require live provider execution.

## Deliverables

- Gallery-first homepage
- Comparison exhibit detail page
- Cognito/Google sign-in plan or implementation
- User and role model
- Seeded prompt exhibits from M0 fixtures
- Protected admin route placeholder

## Product Behavior

Visitors should land in the gallery and understand Prism before signing in. Signing in should unlock account-aware behavior but should not be required to browse public exhibits.

## Data Needed

- Prompt metadata
- Model output metadata
- Comparison artifact reference
- Exhibit editorial notes
- Category and tags
- Published status

## Non-Goals

- Custom prompt execution
- Platform-funded credits
- Saved provider keys
- Full admin CRUD

## Done Definition

- Public gallery loads from seeded data.
- Exhibit pages render comparison artifacts produced by M0.
- Authenticated sessions are recognized.
- Admin routes are role-protected, even if skeletal.

## Current Build Notes

Initial implementation is underway on `codex/m0-diff-engine` after the M0 engine scaffold.

Implemented:

- Next.js App Router web shell
- Gallery-first homepage
- Seeded exhibits generated from M0 fixtures
- Stored GPT-5.5 analysis JSON for the base exhibit set
- Raw-response-first exhibit pages with highlightable analysis
- Exhibit detail pages rendering comparison artifacts
- File-backed local gallery exhibits published from saved runs
- Cognito auth boundary documentation

Still needed before M1 is complete:

- Real Cognito/Google sign-in configuration
- Normalized session provider
- Role-protected admin routes
- Real persisted gallery/catalog data source beyond local files
