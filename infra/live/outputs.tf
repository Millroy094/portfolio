output "cloudfront_domain" {
  value = module.frontend.cloudfront_domain
}

output "cloudfront_id" {
  value = module.frontend.cloudfront_id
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
