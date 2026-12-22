output "graphql_url" {
  description = "Set as GRAPHQL_URL when running the frontend with `pnpm dev`"
  # MiniStack serves function URLs on <id>.lambda-url.<region>.localhost:4566 over plain HTTP
  value = replace(replace(module.backend.graphql_url, "https://", "http://"), ".on.aws/", ".localhost:4566/")
}

output "cognito_user_pool_id" {
  value = aws_cognito_user_pool.local.id
}

output "cognito_client_id" {
  value = aws_cognito_user_pool_client.local.id
}

output "uploads_bucket" {
  value = module.shared.uploads_bucket_name
}

output "profile_table" {
  value = module.shared.profile_table_name
}
