# Auth Boundary

Prism should use Cognito with Google sign-in for the hosted app. The first implementation can keep auth integration behind a small app-level boundary so the gallery can ship before AWS resources exist.

## Roles

- `anonymous`: can browse public gallery exhibits
- `user`: can save account state, submit feedback, and later access gated workbench runs
- `admin`: can access admin studio surfaces

## Session Contract

The web app should consume a normalized session shape:

```ts
interface PrismSession {
  userId: string;
  email: string;
  roles: Array<"user" | "admin">;
}
```

UI components should depend on this normalized shape, not Cognito SDK objects.

## Hosted Cognito Direction

- Cognito user pool owns app users.
- Google sign-in is configured as an external identity provider.
- API requests include a Cognito-issued token.
- Backend verifies tokens and maps claims to Prism roles.
- Admin role assignment should be explicit and auditable.

## Local Development

Local development should support a fake session provider. That keeps gallery, workbench, and admin route behavior testable without AWS credentials.

Current local implementation uses a development-only cookie named `prism_dev_session` with three modes:

- `anonymous`: public gallery access only
- `user`: Workbench and saved run access
- `admin`: user access plus Admin Studio and gallery publishing

The app header includes a local auth switcher for these modes. This control is not a production auth mechanism; it exists so pages and APIs can be built against the normalized session contract before Cognito is wired in.

## M1 Boundary

M1 may show gallery and protected-route placeholders before Cognito resources exist. It should not hard-code Cognito details into general UI components.
