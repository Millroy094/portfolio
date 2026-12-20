output "cloudfront_domain" {
  value       = module.cdn.cloudfront_domain
  description = "CloudFront distribution domain"
}

output "cloudfront_id" {
  value       = module.cdn.cloudfront_id
  description = "CloudFront distribution ID"
}

output "backend_lambda" {
  value = module.backend.lambda_name
}

output "frontend_lambda" {
  value = module.frontend.lambda_arn
}

output "s3_bucket" {
  value = module.frontend.s3_bucket
}

output "dynamodb_tables" {
  value = module.shared.dynamodb_tables
}
