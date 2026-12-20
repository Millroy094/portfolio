# CloudFront Configuration Notes

## Current Status
✅ Local development (ministack) skips CloudFront with `enable_cloudfront = false`
⚠️ Production (live) has CloudFront defined but syntax errors due to AWS provider v6

## Issue
AWS provider v6 changed CloudFront resource syntax:
- **OLD**: `cache_behavior {}` blocks
- **NEW**: `ordered_cache_behavior {}` blocks

## To Fix Production CloudFront:
1. Update `/infra/modules/frontend/main.tf` lines 255-333
2. Replace all `cache_behavior {}` with `ordered_cache_behavior {}`
3. Add `priority` field to each `ordered_cache_behavior` block
4. Example:
```hcl
# OLD (deprecated)
cache_behavior {
  path_pattern = "/_next/static/*"
  ...
}

# NEW (v6+)
ordered_cache_behavior {
  path_pattern = "/_next/static/*"
  priority     = 1  # Must be unique
  ...
}
```

## For Local Development
✅ CloudFront is **skipped** via:
```hcl
module "frontend" {
  enable_cloudfront = false  # Ministack doesn't need CloudFront
}
```

You can test locally without CloudFront using:
- Direct Lambda invocation on http://localhost:3000
- S3 static hosting if needed
- API Gateway as CDN (optional)

## Ministack + CloudFront
Ministack DOES support CloudFront mocking, but it's:
- Not useful for local development (no edge locations)
- Adds complexity unnecessarily
- Better to test in production environment

---
See: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/cloudfront_distribution
