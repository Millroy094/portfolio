output "s3_uploads_bucket" {
  value = aws_s3_bucket.uploads.id
}

output "dynamodb_tables" {
  value = {
    users       = aws_dynamodb_table.users.name
    profiles    = aws_dynamodb_table.profiles.name
    projects    = aws_dynamodb_table.projects.name
    blogs       = aws_dynamodb_table.blogs.name
    comments    = aws_dynamodb_table.comments.name
    experiences = aws_dynamodb_table.experiences.name
    skills      = aws_dynamodb_table.skills.name
  }
}
