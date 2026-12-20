output "cloudfront_domain" {
  value       = aws_cloudfront_distribution.this.domain_name
  description = "CloudFront distribution domain name"
}

output "cloudfront_id" {
  value       = aws_cloudfront_distribution.this.id
  description = "CloudFront distribution ID"
}

output "oai_arn" {
  value       = aws_cloudfront_origin_access_identity.this.iam_arn
  description = "CloudFront OAI ARN for S3 bucket access"
}
