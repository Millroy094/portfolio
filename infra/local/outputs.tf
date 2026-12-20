output "graphql_url" {
  description = "Set as GRAPHQL_URL when running the frontend with `pnpm dev`"
  value       = module.backend.graphql_url
}

output "uploads_bucket" {
  value = module.shared.uploads_bucket_name
}

output "profile_table" {
  value = module.shared.profile_table_name
}
