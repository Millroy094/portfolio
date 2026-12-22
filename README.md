# Portfolio

A Next.js portfolio you can run locally and deploy to AWS. Content is edited in a protected
admin page and stored in DynamoDB; images live in S3. Terraform provisions the infrastructure.

## Run it locally

Install Node.js 24+, pnpm 11+, Terraform 1.9+, and Docker with Compose. Then, from the repository root:

```bash
pnpm install
pnpm dev:local
```

This starts MiniStack (a local AWS emulator), deploys the GraphQL backend and opens the frontend
at http://localhost:3000. No AWS account or external identity provider is needed. The portfolio
starts empty; add your content at http://localhost:3000/admin.

To sign in, open a **second terminal** and create a local admin account:

```bash
bash scripts/create-local-admin.sh
```

Choose an email and password when prompted, then visit http://localhost:3000/login. This account
is local only. Press Ctrl+C to stop the frontend; run `docker compose down` to stop the containers.
See the [local stack guide](docs/infrastructure.md#local-development) if setup fails.

## Make it yours

1. Use `/admin` to enter your name, bio, projects, skills, images, and SEO text. The homepage
   reads this profile rather than hardcoding portfolio content.
2. Replace [the logo](frontend/public/logo.svg) and [the public `llms.txt`](frontend/public/llms.txt)
   before publishing a fork. The latter contains the original portfolio owner's profile and URL.
3. Before deploying your own copy, follow the [production deployment guide](docs/infrastructure.md#deploy-your-own-copy)
   to update the Terraform Cloud workspace, domain, DNS, and AWS credentials. Production uses
   Cognito login by default; an external OIDC provider is optional.

**Important:** After you configure CI, pushes to `main` apply Terraform to your AWS account.
Review the [deployment checklist](docs/infrastructure.md#deploy-your-own-copy) first. AWS resources
may incur charges.

## How it fits together

```text
Browser → CloudFront → Next.js Lambda → GraphQL Lambda → DynamoDB
                  ↘ image Lambda                   ↘ S3 uploads
                  ↘ S3 static assets
Admin login → Cognito hosted login (or optional external OIDC)
```

- [Frontend guide](docs/frontend.md): Next.js routes and runtime settings
- [Backend guide](docs/backend.md): GraphQL operations and authorization
- [Infrastructure guide](docs/infrastructure.md): local stack, Terraform, and AWS deployment

From the root, `pnpm dev:local` runs the full local stack; `pnpm dev` runs **only** the frontend
and requires you to provide its backend/auth settings. Use `pnpm build`, `pnpm lint`, and
`pnpm type-check` before proposing changes.
