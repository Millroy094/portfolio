output "lambda_arn" {
  value       = aws_lambda_function.this.arn
  description = "Frontend Lambda function ARN"
}

output "lambda_invoke_arn" {
  value       = aws_lambda_function.this.invoke_arn
  description = "Frontend Lambda invoke ARN"
}

output "s3_bucket" {
  value       = aws_s3_bucket.assets.id
  description = "S3 bucket ID for assets"
}

output "s3_bucket_arn" {
  value       = aws_s3_bucket.assets.arn
  description = "S3 bucket ARN"
}

output "s3_bucket_regional_domain" {
  value       = aws_s3_bucket.assets.bucket_regional_domain_name
  description = "S3 bucket regional domain name"
}
