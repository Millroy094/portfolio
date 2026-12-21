# Portfolio

Next.js portfolio with an admin editor, a GraphQL API, and Terraform-managed AWS infrastructure.

```
portfolio/
├── frontend/   Next.js 16 app on Lambda (OpenNext)       → docs/frontend.md
├── backend/    GraphQL API (TypeGraphQL + Dynamoose)     → docs/backend.md
├── infra/      Terraform (Terraform Cloud + ministack)   → docs/infrastructure.md
└── scripts/    Local development helpers
```

## Architecture

```
www.<domain> ─▶ CloudFront
                ├─ /_next/image*          ─▶ Image optimizer Lambda
                ├─ /_next/*, public files ─▶ S3 (site bucket, _assets/)
                └─ everything else        ─▶ Next.js server Lambda ─▶ GraphQL Lambda ─▶ DynamoDB
                                                                                      └▶ S3 (uploads)
Admin sign-in: Cognito hosted UI federated with an external OIDC provider (code flow + PKCE).
```

## Getting started

```bash
pnpm install
pnpm dev          # Frontend dev server (see docs/frontend.md for env vars)
pnpm build        # OpenNext frontend bundle + backend bundle
pnpm lint
pnpm type-check
```

`.github/workflows/deploy.yml` lints and builds, then runs `terraform plan` on pull requests to `main`
and `terraform apply` on pushes (or manual runs) on `main`.

## Documentation

- [Frontend](docs/frontend.md) — routes, auth flow, environment variables
- [Backend](docs/backend.md) — module layout, GraphQL API, environment variables
- [Infrastructure](docs/infrastructure.md) — Terraform Cloud setup, first deployment, local stack
