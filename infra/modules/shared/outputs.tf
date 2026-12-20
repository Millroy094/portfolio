output "profile_table_name" {
  value = aws_dynamodb_table.profile.name
}

output "profile_table_arn" {
  value = aws_dynamodb_table.profile.arn
}

output "uploads_bucket_name" {
  value = aws_s3_bucket.uploads.id
}

output "uploads_bucket_arn" {
  value = aws_s3_bucket.uploads.arn
}
