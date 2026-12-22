# Infrastructure and deployment

There are two independent Terraform roots:

- `infra/local/` provisions DynamoDB, S3, a Cognito user pool, and the GraphQL Lambda in
  [MiniStack](https://github.com/ministackorg/ministack). It does not deploy the frontend
  as a Lambda; Next.js runs with `pnpm dev`.
- `infra/live/` provisions the AWS site: CloudFront, the Next.js/OpenNext Lambdas, the
  GraphQL Lambda, DynamoDB, S3, and Cognito. `infra/modules/` contains their shared modules.

Within each module, Terraform files are grouped by concern: `iam.tf` holds roles and
policy documents (including bucket policies), `main.tf` holds Lambda packaging alongside
the functions it serves, and files such as `s3.tf` and `certificate.tf` hold service
resources. File names do not affect Terraform resource addresses or state.

Terraform reads built artifacts. `pnpm dev:local` builds the backend for you; a production
plan or apply needs `pnpm build` first.

## Local development

Prerequisites: Node.js 24+, pnpm 11+, Terraform 1.9+, and a running Docker daemon with Compose.
From the repository root:

```bash
pnpm install
pnpm dev:local
```

The command starts MiniStack at http://localhost:4566, Stackport at http://localhost:3002,
deploys the local backend, and runs the frontend at http://localhost:3000. It configures the
GraphQL URL, upload image host, and local Cognito settings automatically. It may take a few
minutes on the first run while Docker images and Terraform providers are downloaded.

In another terminal, run `bash scripts/create-local-admin.sh`. Enter an email and password
when prompted, then sign in at http://localhost:3000/login and edit your profile at
http://localhost:3000/admin. Running the account script again resets that local password.
Your profile and login are **not** copied to AWS. If you see a missing image host or Cognito
configuration error after changing the setup, stop and restart `pnpm dev:local` to load the
new environment.

Ctrl+C stops the frontend. `docker compose down` stops MiniStack and Stackport; the Docker
volume retains local state. Don't use `docker compose down -v` unless you intend to delete
your local data.

## Deploy your own copy

You need an AWS account, a domain whose DNS records you can edit, a Terraform Cloud
organization/workspace with AWS credentials, and a fork of this repository. This project
uses **remote Terraform execution**, not local AWS credentials in GitHub Actions.

1. **Customize the fork before its first apply.** In `infra/live/provider.tf`, replace the
   Terraform Cloud `organization` and `workspaces.name` with yours. Create that workspace
   with **Remote** execution and working directory `infra/live`. If you want resource names
   other than `portfolio-*`, change `name_prefix` in `infra/live/locals.tf` before deploying.
   Existing deployments should not rename resources casually.
2. **Configure Terraform Cloud.** Give the workspace AWS credentials (for example, Terraform
   Cloud dynamic provider credentials) with permissions for Lambda, IAM, S3, DynamoDB,
   Cognito, CloudFront, ACM in us-east-1, and CloudWatch Logs. Add the Terraform variables
   below. Keep credentials and OIDC secrets in Terraform Cloud, never in the repository.
3. **Configure GitHub Actions.** Add a repository secret named `TF_API_TOKEN` with access to
   your Terraform Cloud workspace, then enable Actions in the fork. The
   [deployment workflow](../.github/workflows/deploy.yml) lints, type-checks, and builds.
   Pull requests to `main` run a Terraform plan; pushes to `main` (and manual runs on `main`)
   **apply** the live stack. Successful push deployments also tag the commit and create a
   GitHub release; manual runs do not create a release.

| Terraform variable | What to provide |
| --- | --- |
| `domain` | **Required.** Your apex domain, such as `example.com`; the site uses `www.example.com`. |
| `oidc_issuer_url`, `oidc_client_id`, `oidc_client_secret` | Optional external SSO. Set **all three** or leave **all three** unset for Cognito's own login. Mark the ID/secret sensitive. |
| `oidc_provider_name` | External provider name; defaults to `Auth`. |
| `cognito_domain_prefix` | Override the derived Cognito domain prefix if it is already taken. |
| `custom_domain_enabled` | Leave `false` for the first deployment; set `true` after certificate validation. |
| `g_tag` | Optional Google Analytics tag. |
| `extra_site_origins` | Optional additional callback/upload origins, for example `http://localhost:3000`. |
| `project_name`, `author`, `managed_by` | Optional resource tags. |

### First deployment and DNS

1. Deploy with `custom_domain_enabled = false`. The `cloudfront_domain` Terraform output
   gives you a temporary public address. Admin login is configured for the `www` domain,
   so finish the DNS steps before using `/admin` in production.
2. Add each `certificate_validation_records` entry (name, type, value) at your DNS provider.
   If you configured external OIDC, register the `oidc_redirect_uri` output with that provider.
3. Point `www.<your-domain>` to `cloudfront_domain` with a CNAME record.
4. Once `certificate_status` is `ISSUED`, set `custom_domain_enabled = true` in Terraform
   Cloud and deploy again. Visit `https://www.<your-domain>` and sign in at `/login`.
5. Without external OIDC, create an admin in the **production** Cognito user pool and set
   a permanent password using the AWS console. Self-sign-up is disabled; only users you
   create can edit the profile. Local MiniStack users do not exist in this pool.

The production GraphQL URL, user pool, hosted-login domain, and site URL are passed to
the Lambda at runtime by Terraform. You do not need to put them in the frontend build.
Use `https://www.<your-domain>` for admin login and uploads; it is the registered
OAuth callback and S3 CORS origin.
