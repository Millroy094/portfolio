# Frontend

`frontend/` is a Next.js 16 app deployed to AWS Lambda with [OpenNext](https://opennext.js.org/aws).

For a complete working site, use the [local quick start](../README.md#run-it-locally).
The standalone `pnpm dev` command below only starts Next.js; it does not start the GraphQL
backend or configure admin login.

## Commands

Run from `frontend/` (or prefix with `pnpm --filter=./frontend` from the root):

```bash
pnpm dev            # http://localhost:3000
pnpm build          # next build
pnpm build:lambda   # OpenNext bundle in .open-next/ (used for deployment)
pnpm lint
pnpm type-check
```

## Structure

- `app/` - Routes, including `auth/{login,callback,logout}` route handlers and the `admin` editor
- `proxy.ts` - Protects `/admin`: verifies the access token and refreshes it when expired
- `lib/auth/` - Cognito OAuth (PKCE) helpers and session cookies
- `lib/graphql/` - Server-side GraphQL client and typed profile/asset operations
- `lib/medium.ts` - Latest posts from the profile's Medium RSS feed (cached 30 minutes per instance)
- `open-next.config.ts` - S3 incremental cache, in-process revalidation, no tag cache

## Environment variables

Runtime (set on the production Lambda by Terraform; `pnpm dev:local` sets local values
automatically). If you run only `pnpm dev`, supply the appropriate values in `.env.local`:

| Name | Description |
| --- | --- |
| `PUBLIC_URL` | Public site origin, e.g. `https://www.example.com` |
| `GRAPHQL_URL` | Backend Function URL |
| `COGNITO_DOMAIN` | Cognito hosted domain, e.g. `https://<prefix>.auth.eu-west-2.amazoncognito.com` |
| `COGNITO_CLIENT_ID`, `COGNITO_USER_POOL_ID` | Cognito app client and user pool |
| `OIDC_PROVIDER_NAME` | External OIDC provider name, or `COGNITO` for Cognito's own hosted login |
| `COGNITO_JWKS_URL` | Optional local MiniStack JWKS URL for offline token verification |
| `G_TAG` | Optional Google Analytics tag |

The image configuration also reads `LOCAL_UPLOADS_BUCKET` when the local dev server starts;
`pnpm dev:local` supplies it. Other frontend settings above are read at runtime, so the
same production build works for any domain.

For local MiniStack sign-in, use `pnpm dev:local` and create an account as described in
[Infrastructure](./infrastructure.md#local-stack). To use the live SSO provider instead,
add `http://localhost:3000` to Terraform's `extra_site_origins` variable and configure
the frontend's Cognito environment variables.
