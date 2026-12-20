output "cloudfront_domain" {
  value = aws_cloudfront_distribution.this.domain_name
}

output "cloudfront_id" {
  value = aws_cloudfront_distribution.this.id
}

output "lambda_arn" {
  value = aws_lambda_function.this.arn
}

output "s3_bucket" {
  value = aws_s3_bucket.assets.id
}
