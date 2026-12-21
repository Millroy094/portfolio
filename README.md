# Portfolio - Serverless Monorepo

Next.js portfolio with an admin editor, a GraphQL API, and Terraform-managed AWS infrastructure.

## Structure

```
portfolio/
├── frontend/   Next.js 16 app, deployed to Lambda with OpenNext
├── backend/    GraphQL API (TypeGraphQL + Dynamoose) on Lambda
├── infra/      Terraform (live = AWS via Terraform Cloud, local = ministack)
└── scripts/    Local development helpers
```

## Architecture

```
www.<domain> ─▶ CloudFront
                ├─ /_next/image*         ─▶ Image optimizer Lambda
                ├─ /_next/*, public files ─▶ S3 (site bucket, _assets/)
                └─ everything else        ─▶ Next.js server Lambda ─▶ GraphQL Lambda ─▶ DynamoDB
                                                                                     └▶ S3 (uploads)
Admin sign-in: Cognito hosted UI federated with an external OIDC provider (code flow + PKCE).
```

- Public pages read the profile without authentication on every request, so saved changes show immediately.
- Admin writes require a Cognito access token, verified by both the Next.js proxy and the GraphQL Lambda.
- Avatars and badges are uploaded from the browser to S3 with presigned URLs.

## Commands

```bash
pnpm install
pnpm dev          # Frontend dev server (needs GRAPHQL_URL etc., see frontend/README.md)
pnpm build        # OpenNext frontend bundle + backend bundle
pnpm lint
pnpm type-check
pnpm tf:plan      # Plan infra/live (needs a build first)
```

## Deployment

Pushes to `main` run `.github/workflows/deploy.yml`: lint, build, `terraform plan`, then `terraform apply`.
See `infra/README.md` for the required GitHub variables/secrets and the custom-domain steps.
