output "site_url" {
  value = local.site_url
}

output "cloudfront_domain" {
  description = "Point a CNAME for www.<domain> at this value"
  value       = module.cdn.cloudfront_domain
}

output "cloudfront_id" {
  value = module.cdn.cloudfront_id
}

output "certificate_validation_records" {
  value = module.cdn.certificate_validation_records
}

output "certificate_status" {
  value = module.cdn.certificate_status
}

output "graphql_url" {
  value = module.backend.graphql_url
}

output "oidc_redirect_uri" {
  description = "Register this redirect URI with the external OIDC provider"
  value       = module.auth.oidc_redirect_uri
}

output "uploads_bucket" {
  value = module.shared.uploads_bucket_name
}

output "profile_table" {
  value = module.shared.profile_table_name
}
