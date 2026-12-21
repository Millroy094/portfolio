# Frontend

`frontend/` is a Next.js 16 app deployed to AWS Lambda with [OpenNext](https://opennext.js.org/aws).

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

Runtime (set on the Lambda by Terraform; put them in `.env.local` for `pnpm dev`):

| Name | Description |
| --- | --- |
| `PUBLIC_URL` | Public site origin, e.g. `https://www.example.com` |
| `GRAPHQL_URL` | Backend Function URL |
| `COGNITO_DOMAIN` | Cognito hosted domain, e.g. `https://<prefix>.auth.eu-west-2.amazoncognito.com` |
| `COGNITO_CLIENT_ID`, `COGNITO_USER_POOL_ID` | Cognito app client and user pool |
| `OIDC_PROVIDER_NAME` | Name of the Cognito OIDC identity provider |

| `G_TAG` | Optional Google Analytics tag |

Nothing is read at build time, so the same build works for any domain.

To sign in locally, add `http://localhost:3000` to the Terraform `extra_site_origins` variable.
