output "cloudfront_domain" {
  value = "http://localhost:4566"
}

output "backend_lambda" {
  value = module.backend.lambda_name
}

output "frontend_lambda" {
  value = module.frontend.lambda_arn
}

output "dynamodb_tables" {
  value = module.shared.dynamodb_tables
}
