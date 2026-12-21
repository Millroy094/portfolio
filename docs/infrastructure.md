# Infrastructure

Terraform lives in `infra/`:

- `live/` - Production AWS stack, run remotely in Terraform Cloud (`millroyfernandes/portfolio`).
  GitHub Actions builds the app and starts CLI-driven runs; the build output is uploaded with the
  configuration (see [`.terraformignore`](../.terraformignore)).
- `local/` - Data layer + GraphQL Lambda in [ministack](https://github.com/ministackorg/ministack).
- `modules/` - `shared` (DynamoDB + uploads bucket), `auth` (Cognito + OIDC), `backend`,
  `frontend` (OpenNext Lambdas + site bucket), `cdn` (CloudFront + ACM).

Terraform reads the build output, so run `pnpm build` before `plan`/`apply`.

## Configuration

Terraform Cloud workspace `portfolio`:

- Settings: **Remote** execution mode, Terraform working directory `infra/live`.
- AWS credentials (e.g. dynamic provider credentials) able to manage Lambda, IAM, S3, DynamoDB,
  Cognito, CloudFront, ACM (us-east-1) and CloudWatch Logs.
- Terraform variables:

| Variable | Notes |
| --- | --- |
| `domain` | Apex domain, e.g. `example.com` (site is `www.<domain>`) |
| `oidc_issuer_url` | Issuer URL of the external OIDC provider |
| `oidc_client_id`, `oidc_client_secret` | Sensitive |
| `oidc_provider_name` | Optional, defaults to `Auth` |
| `g_tag` | Optional Google Analytics tag |
| `custom_domain_enabled` | `true` once the certificate is issued (see below) |
| `project_name`, `author`, `managed_by` | Optional resource tags (e.g. from a shared variable set) |

GitHub repository: secret `TF_API_TOKEN` (Terraform Cloud API token). Everything else lives in Terraform Cloud.

## First deployment

1. Deploy with `custom_domain_enabled` unset. The site is reachable at the `cloudfront_domain` output.
2. In the external OIDC provider, allow the `oidc_redirect_uri` output as a redirect URI.
3. At your DNS provider, add the `certificate_validation_records` output and a CNAME
   `www.<domain>` → `cloudfront_domain`.
4. When `certificate_status` is `ISSUED`, set `custom_domain_enabled = true` in Terraform Cloud and redeploy.

Admin sign-in and image uploads only work on `https://www.<domain>` (the registered callback/CORS origin).

## Local stack

```bash
docker-compose up -d
pnpm build
cd infra/local && terraform init && terraform apply
```

Use the `graphql_url` output as `GRAPHQL_URL` for `pnpm dev`.
