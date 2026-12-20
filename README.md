# Portfolio - Serverless Monorepo

Production-ready serverless portfolio with Next.js frontend, GraphQL backend, and AWS infrastructure.

## Structure

```
portfolio/
├── frontend/          Next.js app (Lambda + CloudFront)
├── backend/           GraphQL API (Lambda)
├── infra/             Terraform configuration
└── pnpm-workspace.yaml
```

## Quick Start

```bash
pnpm install
pnpm build
pnpm dev
```

## Commands

```bash
pnpm dev              # Frontend dev server
pnpm build            # Build frontend & backend
pnpm build:frontend   # Frontend only
pnpm build:backend    # Backend only
pnpm deploy           # Deploy all
pnpm deploy:frontend  # Deploy frontend only
pnpm deploy:backend   # Deploy backend only
```

## Architecture

- **Frontend**: Next.js 16 → Lambda (via OpenNext) → CloudFront CDN
- **Backend**: GraphQL API → Lambda → DynamoDB + S3
- **CloudFront**: Single distribution serving both frontend and backend

All requests go through CloudFront:
- `/` → Frontend Lambda
- `/api/*` → Backend Lambda  
- `/_next/static/*` → S3 (cached 1 year)
- `/public/*` → S3 (cached 24hrs)

## Infrastructure

Frontend and backend share the same CloudFront distribution. Backend Lambda is proxied through cache behaviors:
- `/api/graphql*` → Backend Lambda (no cache)
- `/api/*` → Backend Lambda (no cache)

See `infra/frontend.tf` for complete configuration.

## Development

```bash
# Terminal 1: Frontend
pnpm dev

# Terminal 2: Backend (optional)
pnpm --filter=backend dev
```

## Deployment

```bash
pnpm deploy

# Or specific:
pnpm deploy:frontend
pnpm deploy:backend
pnpm tf:plan
pnpm tf:apply
```

## Cost

~$18-35/month (Lambda, CloudFront, DynamoDB, S3)

## Docs

- `frontend/README.md` - Next.js development
- `backend/README.md` - GraphQL API
- `infra/README.md` - Terraform deployment
