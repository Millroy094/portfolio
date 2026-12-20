# Infrastructure - Terraform

AWS infrastructure as code for serverless portfolio.

## Setup

```bash
terraform init
terraform plan
terraform apply
```

## Configuration

Create `terraform.tfvars`:
```hcl
aws_region          = "us-east-1"
project_name        = "portfolio"
environment         = "prod"
lambda_memory_mb    = 1024
lambda_timeout_seconds = 60
domain              = "yourdomain.com"
```

## Resources

- **Frontend Lambda** - Next.js application (1GB memory, 60s timeout)
- **Backend Lambda** - GraphQL API (1GB memory, 60s timeout)
- **CloudFront** - CDN distribution (unified for frontend + backend)
- **S3** - Static asset storage
- **DynamoDB** - 7 tables (users, profiles, projects, blogs, comments, experiences, skills)
- **API Gateway** - (optional, backend can run behind CloudFront only)

## Architecture

```
Domain (yourndomain.com)
        ↓
   CloudFront CDN
   ├─ / → Frontend Lambda (SSR)
   ├─ /api/* → Backend Lambda (GraphQL)
   └─ /_next/static/* → S3 (1 year cache)
        ↓
   Lambda Functions
   └─ DynamoDB + S3
```

## Commands

```bash
terraform init           # Initialize
terraform plan           # Preview changes
terraform apply          # Deploy
terraform destroy        # Remove all
terraform state list     # View state
terraform output         # Show outputs
```

## Outputs

After deployment:
```bash
terraform output cloudfront_domain  # Your CloudFront URL
terraform output cloudfront_id      # CloudFront ID
terraform output frontend_lambda_arn
terraform output frontend_bucket
```

## Files

- `frontend.tf` - Frontend Lambda + CloudFront + S3
- `dynamodb.tf` - Database tables
- `s3.tf` - S3 buckets
- `lambda.tf` - Lambda execution roles
- `api_gateway.tf` - API Gateway (optional)
- `variables.tf` - Input variables
- `outputs.tf` - Output values
- `provider.tf` - AWS provider

## Cost

Monthly estimate:
- Lambda: $5-10
- CloudFront: $2-5
- DynamoDB: $5-10
- S3: $1-2
- **Total: $13-27/month**

## Notes

Frontend and backend both run on Lambda behind the same CloudFront distribution. Backend requests are routed via cache behaviors:
- `/api/graphql*` - No cache
- `/api/*` - No cache

Static files are cached on S3 and CloudFront for 1 year.
