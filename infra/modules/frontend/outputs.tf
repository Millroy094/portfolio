output "site_bucket_name" {
  value = aws_s3_bucket.site.id
}

output "site_bucket_arn" {
  value = aws_s3_bucket.site.arn
}

output "site_bucket_regional_domain" {
  value = aws_s3_bucket.site.bucket_regional_domain_name
}

output "server_function_url" {
  value = aws_lambda_function_url.server.function_url
}

output "image_function_url" {
  value = aws_lambda_function_url.image.function_url
}
